import {spawnSync} from 'node:child_process';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {it,expect} from 'vitest';
import {parseMediaReconcileArgs} from './media-task-reconcile';
it('CLI默认只读且不接受operator自报身份',()=>{expect(parseMediaReconcileArgs(['--task','00000000-0000-4000-8000-000000000001']).dryRun).toBe(true);expect(()=>parseMediaReconcileArgs(['--operator','admin'])).toThrow();expect(()=>parseMediaReconcileArgs(['--write','--task','00000000-0000-4000-8000-000000000001'])).toThrow('media_operations_unconfigured')});

it('接收操作文件、审批文件与对应证据，并拒绝把身份作为命令行选项传入',()=>{
 const args=['--write','--operation','operation.json','--approvals','approval.json','--evidence','evidence.json'];
 expect(parseMediaReconcileArgs(args)).toEqual({dryRun:false,operationPath:'operation.json',approvalsPath:'approval.json',evidencePath:'evidence.json'});
 expect(()=>parseMediaReconcileArgs([...args,'--operator','admin'])).toThrow();
 expect(()=>parseMediaReconcileArgs(args.slice(0,-2))).toThrow();
});


it('在没有数据库凭据时导出可离线签署的完整字节', () => {
 const directory = mkdtempSync(join(tmpdir(), 'framekoi-signing-'));
 try {
  const operationPath = join(directory, 'operation.json');
  writeFileSync(operationPath, '{}\n');
  const env = {...process.env};
  delete env.DATABASE_URL;
  const result = spawnSync(process.execPath, [
   '--import', 'tsx', 'scripts/media-task-reconcile.ts', '--signing-payload', 'offline-test', operationPath,
  ], {env, encoding: 'utf8', timeout: 4000});
  expect(result.status, result.stderr.split('\n').find(line => line.startsWith('Error:'))).toBe(0);
  expect(result.stdout).toBe('framekoi-media-operation/v1\noffline-test\n44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a\n');
 } finally {
  rmSync(directory, {recursive: true, force: true});
 }
});
