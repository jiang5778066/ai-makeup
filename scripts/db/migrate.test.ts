// @vitest-environment node
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import postgres from "postgres";
import { migrationOnClient } from "./migration";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import { createMediaStore } from "../../src/lib/media-persistence";
import { createMediaProcessor } from "../../src/lib/media-processor";
import type { MediaDatabase, MediaRequest } from "../../src/lib/media-contracts";
import { unavailableMediaStorage } from "../../src/lib/media-storage";
import compatibility from "./compatibility.json";
import { browPreviewIncrement } from "../../src/lib/brow-preview-stats";

// 迁移测试显式传入隔离库；任何误用应用连接都应立即失败。
vi.mock("../../src/db/client", () => ({ db: new Proxy({}, { get() { throw new Error("迁移测试禁止使用应用数据库连接"); } }) }));
const url = process.env.TEST_DATABASE_URL;
if (url) {
  const fixture = new URL(url);
  if (!["127.0.0.1", "localhost"].includes(fixture.hostname) || fixture.username !== "postgres" || fixture.password !== "fixture_only" || fixture.pathname !== "/postgres") throw new Error("集成测试只允许本机专用 fixture 数据库");
}
// fixture适配只在测试文件中存在，不修改生产URL验证或TLS。
const operate = async (input: string, mode: "status" | "migrate", folder?: string, approved?: string[]) => {
  const client = postgres(input, { max: 1, prepare: false, onnotice: () => {} });
  try { return await migrationOnClient(client, mode, folder, approved); } finally { await client.end(); }
};
const migrateDatabase = (input: string, folder?: string, approved?: string[]) => operate(input, "migrate", folder, approved);
const databaseStatus = (input: string) => operate(input, "status");
describe.skipIf(!url)("隔离 Postgres17 原生 Drizzle 迁移", () => {
  const db = postgres(url!, { max: 1, prepare: false, onnotice: () => {} });
  beforeEach(async () => {
    await db.unsafe('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE; CREATE SCHEMA IF NOT EXISTS auth; CREATE TABLE IF NOT EXISTS auth.users (id uuid PRIMARY KEY);');
  });
  afterAll(async () => { await db.end(); });
  it("二次执行保留数据且不重建托管表", async () => {
    const before = await db`select oid from pg_class where oid='auth.users'::regclass`;
    const first = await migrateDatabase(url!);
    await db`insert into auth.users(id) values ('11111111-1111-4111-8111-111111111111') on conflict do nothing`;
    await db`insert into public.projects(user_id,name) values ('11111111-1111-4111-8111-111111111111', '保留数据')`;
    const second = await migrateDatabase(url!);
    expect(first.applied).toHaveLength(7); expect(second.applied).toHaveLength(7); expect(second.pending).toEqual([]);
    expect((await db`select name from public.projects`)[0].name).toBe("保留数据");
    expect(await db`select oid from pg_class where oid='auth.users'::regclass`).toEqual(before);
    expect((await db`select count(*) from drizzle.__drizzle_migrations`)[0].count).toBe("7");
    expect((await db`select count(*) from pg_constraint where connamespace='public'::regnamespace and contype='c'`)[0].count).toBe("32");
    expect((await db`select count(*) from pg_class where relnamespace='public'::regnamespace and relkind='r' and relrowsecurity`)[0].count).toBe("17");
  });
  it.each([1, 2, 3, 4, 5, 6])("原生历史前缀%d逐步升级保留已有行与托管表", async prefix => {
    const root = mkdtempSync(join(tmpdir(), "release-db-prefix-"));
    try {
      mkdirSync(join(root, "meta"));
      const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
      journal.entries = journal.entries.slice(0, prefix);
      writeFileSync(join(root, "meta/_journal.json"), JSON.stringify(journal));
      for (const { tag } of journal.entries) writeFileSync(join(root, tag + ".sql"), readFileSync("drizzle/" + tag + ".sql"));
      expect((await migrateDatabase(url!, root, compatibility.approvedHashes.slice(0, prefix))).applied).toHaveLength(prefix);
      await db`insert into auth.users(id) values ('22222222-2222-4222-8222-222222222222') on conflict do nothing`;
      await db`insert into public.projects(user_id,name) values ('22222222-2222-4222-8222-222222222222', '前缀已有数据')`;
      const managed = await db`select oid from pg_class where oid='auth.users'::regclass`;
      const before = await databaseStatus(url!);
      expect(before.applied).toHaveLength(prefix); expect(before.pending).toHaveLength(7-prefix);
      expect((await migrateDatabase(url!)).applied).toHaveLength(7);
      expect((await db`select name from public.projects`)[0].name).toBe("前缀已有数据");
      expect(await db`select oid from pg_class where oid='auth.users'::regclass`).toEqual(managed);
      expect((await migrateDatabase(url!)).pending).toEqual([]);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
  it("试眉计数按日、语言和来源聚合，匿名角色不可读写", async () => {
    await db`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF; END $$`;
    await migrateDatabase(url!);
    const local = drizzle(db);
    await local.execute(browPreviewIncrement("photo", "en"));
    await Promise.all([local.execute(browPreviewIncrement("photo", "en")), local.execute(browPreviewIncrement("sample", "zh-CN"))]);
    expect(await db`SELECT locale, source, total::int FROM brow_preview_daily ORDER BY locale, source`).toEqual([
      { locale: "en", source: "photo", total: 2 }, { locale: "zh-CN", source: "sample", total: 1 }
    ]);
    const [grants] = await db`SELECT has_table_privilege('anon', 'public.brow_preview_daily', 'SELECT') AS readable,
      has_table_privilege('anon', 'public.brow_preview_daily', 'INSERT') AS writable`;
    expect(grants).toEqual({ readable: false, writable: false });
    await db`UPDATE brow_preview_daily SET total=2000 WHERE locale='en' AND source='photo'`;
    expect(await local.execute(browPreviewIncrement("photo", "en"))).toHaveLength(0);
    expect(await db`SELECT total::int FROM brow_preview_daily WHERE locale='en' AND source='photo'`).toEqual([{ total: 2000 }]);
    const other = postgres(url!, { max: 1, prepare: false });
    try {
      await other.begin(async tx => {
        await tx`SELECT pg_advisory_xact_lock(20261201, 5301)`;
        expect(await local.execute(browPreviewIncrement("camera", "en"))).toHaveLength(0);
      });
    } finally { await other.end(); }

  });
  it("首次投递迁移只补历史待派发预付任务，SQL 回放及事务回滚保留原数据", async () => {
    const root = mkdtempSync(join(tmpdir(), "release-db-makeup-prefix-"));
    const tag = "0004_makeup_initial_dispatch";
    const migration = readFileSync(`drizzle/${tag}.sql`, "utf8");
    try {
      mkdirSync(join(root, "meta"));
      const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
      journal.entries = journal.entries.slice(0, 4);
      writeFileSync(join(root, "meta/_journal.json"), JSON.stringify(journal));
      for (const entry of journal.entries) writeFileSync(join(root, entry.tag + ".sql"), readFileSync("drizzle/" + entry.tag + ".sql"));
      await migrateDatabase(url!, root, compatibility.approvedHashes.slice(0, 4));
      const [{ id: owner }] = await db`INSERT INTO auth.users (id) VALUES (gen_random_uuid()) RETURNING id`;
      const [{ id: lot }] = await db`INSERT INTO credit_grants (user_id,source_type,source_id,initial_amount,remaining)
        VALUES (${owner},'admin_adjust','fixture',3,0) RETURNING id`;
      await db`INSERT INTO credit_balances (user_id,balance) VALUES (${owner},0)`;
      const rows = await db`INSERT INTO generations (user_id,upload_key,style_id,status,error,deleted_at)
        VALUES (${owner},'fixture-queued','natural','queued',null,null),
          (${owner},'fixture-running','natural','running','creative_submission_pending',null),
          (${owner},'fixture-unpaid','natural','queued',null,null),
          (${owner},'fixture-deleted','natural','queued',null,now())
        RETURNING id,upload_key`;
      for (const row of rows.filter(row => row.upload_key !== "fixture-unpaid")) {
        await db`INSERT INTO credit_consumptions (user_id,grant_id,ref_type,ref_id,amount)
          VALUES (${owner},${lot},'generation',${row.id},1)`;
        await db`INSERT INTO credits_ledger (user_id,delta,reason,ref_type,ref_id)
          VALUES (${owner},-1,'generation','generation',${row.id})`;
      }

      await expect(db.begin(async tx => {
        await tx.unsafe(migration);
        expect((await tx`SELECT upload_key FROM generations WHERE dispatch_due_at IS NOT NULL`))
          .toEqual([{ upload_key: "fixture-queued" }]);
        await tx`SELECT 1/0`;
      })).rejects.toMatchObject({ code: "22012" });
      expect((await databaseStatus(url!)).pending).toEqual([tag, "0005_creem_video_wallet", "0006_brow_preview_daily"]);
      expect((await db`SELECT count(*)::int AS count FROM generations`)[0].count).toBe(4);

      expect((await migrateDatabase(url!)).applied.slice(-3)).toEqual([tag, "0005_creem_video_wallet", "0006_brow_preview_daily"]);
      const due = await db`SELECT id, upload_key, dispatch_due_at::text FROM generations WHERE dispatch_due_at IS NOT NULL`;
      expect(due).toEqual([{
        id: rows[0].id, upload_key: "fixture-queued", dispatch_due_at: expect.any(String)
      }]);
      await db.unsafe(migration);
      expect(await db`SELECT id,upload_key,dispatch_due_at::text FROM generations WHERE dispatch_due_at IS NOT NULL`).toEqual(due);
      expect(await db`SELECT sum(delta)::int AS net FROM credits_ledger`).toEqual([{ net: -3 }]);
      expect(await db`SELECT count(*)::int AS count FROM credit_consumptions WHERE grant_id=${lot}`).toEqual([{ count: 3 }]);
      expect(await db`SELECT balance FROM credit_balances WHERE user_id=${owner}`).toEqual([{ balance: 0 }]);
      expect(await db`SELECT error FROM generations WHERE id=${rows[1].id}`).toEqual([{ error: "creative_submission_pending" }]);
      expect((await migrateDatabase(url!)).pending).toEqual([]);
      console.info("历史数据迁移", { backfilled: due.length, oldTasks: rows.length, consumptionRows: 3, sqlRollback: "22012" });
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
  it("Creem 扣款完成前数据库拒绝旧 worker 提交，失败只冲正原扣款", async () => {
    await migrateDatabase(url!);
    const owner = randomUUID();
    await db`INSERT INTO auth.users (id) VALUES (${owner})`;
    const local = drizzle(db);
    const database: MediaDatabase = {
      execute: async (query) => Array.from(await local.execute(query)),
      transaction: (run) => local.transaction((tx) => run({ execute: async (query) => Array.from(await tx.execute(query)) })),
    };
    const store = createMediaStore(database);
    const request: MediaRequest = {
      mediaType: "video", model: "grok-imagine-video-1.5", mode: "text_to_video", prompt: "纸船漂在水上",
      inputIds: [], locale: "zh-CN", consent: true, consentVersion: "media-v1", clientIntentId: randomUUID(),
      parameters: { durationSeconds: 1, resolution: "480p" },
    };
    const hash = "a".repeat(64);
    const quote = {
      version: 1 as const, quoteId: randomUUID(), userId: owner, payloadHash: hash, expiresAt: Date.now() + 60_000,
      credits: 4, tariffVersion: "fixture", providerUpperCents: 20, dailyCapCents: 500,
      providerAccountRef: "fixture-provider", budgetApprovalRef: "fixture-budget",
    };
    const key = randomUUID();
    const binding = { mode: "test" as const, accountId: "cca_fixture", moderationId: "mod_fixture" };
    const attempts = await Promise.all([store.create(owner, key, request, hash, quote, binding), store.create(owner, key, request, hash, quote, binding)]);
    const task = attempts[0].task;
    expect(attempts.map(result => result.task.id)).toEqual([task.id, task.id]);
    expect(attempts.filter(result => !result.replayed)).toHaveLength(1);
    await expect(db.begin(async tx=>{
      await tx`SELECT set_config('framekoi.creem_worker_mode','test',true)`;
      await tx`UPDATE media_tasks SET submission_id=gen_random_uuid() WHERE id=${task.id}`;
    })).rejects.toMatchObject({ code: "23514" });
    const calls: string[] = [];
    const processor = createMediaProcessor(store, { get: () => ({
      modes: ["text_to_video"],
      submit: async () => { calls.push("submit"); return { kind: "definitive_failure", code: "provider_rejected" }; },
      query: async () => { throw new Error("不应查询未创建的供应商任务"); },
    }) }, unavailableMediaStorage, { creemMode: "test", creem: {
      findDebit: async () => null,
      debit: async (input) => { expect(input).toEqual({ accountId: binding.accountId, moderationId: binding.moderationId, taskId: task.id, credits: 4 }); calls.push("debit"); return "cct_debit"; },
      reverse: async (input) => { expect(input.transactionId).toBe("cct_debit"); calls.push("reverse"); return "cct_reversal"; },
    } });
    await processor(task.id);
    expect(calls).toEqual(["debit"]);
    expect(await store.get(task.id)).toMatchObject({ creem_payment: { debitId: "cct_debit" }, submission_id: null });
    expect(await store.claim(task.id)).toBeNull();
    expect(await store.claim(task.id,undefined,"prod")).toBeNull();
    expect(await store.get(task.id)).toMatchObject({status:"reserved",submission_id:null,lease_token:null});
    await processor(task.id);
    expect(await store.get(task.id)).toMatchObject({ status: "reconciling", reconcile_stage: "accounting" });
    await processor(task.id);
    await processor(task.id);
    expect(calls).toEqual(["debit", "submit", "reverse"]);
    expect(await store.get(task.id)).toMatchObject({ status: "refunded", creem_payment: { reversalId: "cct_reversal" } });
    expect(await db`SELECT id FROM credits_ledger WHERE user_id=${owner}`).toEqual([]);
    expect(await db`SELECT balance FROM credit_balances WHERE user_id=${owner}`).toEqual([]);
    await db.begin(async tx=>{
      await tx`DELETE FROM media_task_events WHERE task_id=${task.id}`;
      await tx`DELETE FROM media_tasks WHERE id=${task.id}`;
    });
    expect(await db`SELECT payment,credit_state,credits FROM creem_media_settlements WHERE task_id=${task.id}`).toEqual([
      expect.objectContaining({payment:{...binding,debitAttempted:true,debitId:"cct_debit",reversalId:"cct_reversal"},credit_state:"refunded",credits:4}),
    ]);
  });
  it("已有未跟踪业务表在写历史前阻塞", async () => {
    await db`create table public.existing_data(id int)`;
    await expect(migrateDatabase(url!)).rejects.toThrow("未跟踪");
    expect((await db`select to_regclass('drizzle.__drizzle_migrations') as name`)[0].name).toBeNull();
  });
  it("SQL 中断事务不标记成功且无部分建表", async () => {
    const root = mkdtempSync(join(tmpdir(), "release-db-failure-"));
    try {
      mkdirSync(join(root, "meta"));
      const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
      journal.entries = journal.entries.slice(0, 1);
      writeFileSync(join(root, "meta/_journal.json"), JSON.stringify(journal));
      const sql = readFileSync("drizzle/0001_production_readiness.sql", "utf8") + '\nSELECT 1/0;';
      writeFileSync(join(root, "0001_production_readiness.sql"), sql);
      const approved = [createHash("sha256").update(sql).digest("hex")];
      await expect(migrateDatabase(url!, root, approved)).rejects.toThrow();
      expect((await db`select to_regclass('drizzle.__drizzle_migrations') as name`)[0].name).toBeNull();
      expect((await db`select to_regclass('public.projects') as name`)[0].name).toBeNull();
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
  it("历史哈希被改或未来破坏式迁移未审核时阻塞", async () => {
    await migrateDatabase(url!); await db`update drizzle.__drizzle_migrations set hash='tampered'`;
    await expect(databaseStatus(url!)).rejects.toThrow("历史");
    await expect(migrateDatabase(url!, "drizzle", [])).rejects.toThrow("兼容性");
  });
  it("已有历史也不能接管额外未跟踪表", async () => {
    await migrateDatabase(url!); await db`create table public.untracked_data(id int)`;
    await expect(databaseStatus(url!)).rejects.toThrow("未跟踪");
  });
  it.each([
    'DROP TABLE public.ai_daily_usage',
    'ALTER TABLE public.generations DROP COLUMN error',
    'ALTER TABLE public.generations DROP CONSTRAINT generations_status_check',
    'DROP INDEX public.orders_provider_transaction_uq',
    'ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY',
    'ALTER TABLE public.generations ALTER COLUMN intensity SET DEFAULT 99',
    'ALTER TABLE public.projects ALTER COLUMN name DROP NOT NULL',
    'ALTER TABLE public.orders ALTER COLUMN amount_cents TYPE numeric',
    'ALTER TABLE public.projects DROP CONSTRAINT projects_user_id_fkey',
    'CREATE POLICY unexpected ON public.projects USING (true)',
    'ALTER TABLE public.ai_daily_usage DROP CONSTRAINT ai_daily_usage_pkey',
    'ALTER TABLE public.credit_grants DROP CONSTRAINT credit_grants_amount_check, ADD CONSTRAINT credit_grants_amount_check CHECK (remaining >= 0)',
    'ALTER TABLE public.projects FORCE ROW LEVEL SECURITY'
  ])("合法历史但结构漂移阻塞：%s", async sql => {
    await migrateDatabase(url!); await db.unsafe(sql);
    await expect(databaseStatus(url!)).rejects.toThrow("结构");
    expect((await db`select count(*) from drizzle.__drizzle_migrations`)[0].count).toBe("7");
  });
  it("并发迁移锁阻止第二个执行者", async () => {
    await db`select pg_advisory_lock(784520261105)`;
    try { await expect(migrateDatabase(url!)).rejects.toThrow("已有迁移"); }
    finally { await db`select pg_advisory_unlock(784520261105)`; }
  });
  it.each(["before-ddl", "during-ddl"])("%s会话终止后回滚全部结构且不重连继续", async point => {
    const client = postgres(url!, { max: 1, prepare: false, onnotice: () => {}, connection: { application_name: `release-disconnect-${point}` } });
    const root = mkdtempSync(join(tmpdir(), "release-db-disconnect-"));
    try {
      mkdirSync(join(root, "meta"));
      const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
      journal.entries = journal.entries.slice(0, 1);
      writeFileSync(join(root, "meta/_journal.json"), JSON.stringify(journal));
      const original = readFileSync("drizzle/0001_production_readiness.sql", "utf8");
      const sql = point === "before-ddl" ? "SELECT pg_sleep(20);\n" + original : original.replace('CREATE INDEX "projects_user_idx"', 'SELECT pg_sleep(20);\nCREATE INDEX "projects_user_idx"');
      writeFileSync(join(root, "0001_production_readiness.sql"), sql);
      const pending = migrationOnClient(client, "migrate", root, [createHash("sha256").update(sql).digest("hex")]);
      const rejected = expect(pending).rejects.toThrow();
      let pid: number | undefined;
      for (let attempt = 0; attempt < 100; attempt++) {
        const rows = await db`select pid from pg_stat_activity where application_name=${`release-disconnect-${point}`} and wait_event='PgSleep'`;
        if (rows.length) { pid = rows[0].pid; break; }
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      expect(pid).toBeDefined();
      await db`select pg_terminate_backend(${pid!})`;
      await rejected;
      expect((await db`select to_regclass('public.projects') as name`)[0].name).toBeNull();
      expect((await db`select to_regclass('drizzle.__drizzle_migrations') as name`)[0].name).toBeNull();
      expect((await migrateDatabase(url!)).applied).toHaveLength(7);
    } finally { await client.end({ timeout: 1 }); rmSync(root, { recursive: true, force: true }); }
  });
  it("缺少托管依赖不创建 auth.users", async () => {
    await db`drop table auth.users`;
    await expect(migrateDatabase(url!)).rejects.toThrow("托管依赖");
    expect((await db`select to_regclass('auth.users') as name`)[0].name).toBeNull();
  });
});
