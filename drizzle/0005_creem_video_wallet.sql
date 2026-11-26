CREATE TABLE creem_customer_bindings (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE cascade,
 mode text NOT NULL,
 customer_id text NOT NULL,
 PRIMARY KEY (user_id, mode),
 CONSTRAINT creem_customer_mode_check CHECK(mode IN ('test','prod')),
 CONSTRAINT creem_customer_identity_check CHECK(customer_id ~ '^cust_[A-Za-z0-9_-]{1,187}$'),
 CONSTRAINT creem_customer_binding_unique UNIQUE (mode, customer_id)
);
ALTER TABLE creem_customer_bindings ENABLE ROW LEVEL SECURITY;

ALTER TABLE media_tasks ADD COLUMN creem_payment jsonb;
-- 付款回执落库前禁止写入供应商提交意图，包括滚动发布期间的旧 worker。
ALTER TABLE media_tasks ADD CONSTRAINT media_creem_payment_check CHECK (
 creem_payment IS NULL OR (
  media_type='video' AND model='grok-imagine-video-1.5' AND mode IN ('image_to_video','text_to_video')
  AND jsonb_typeof(creem_payment)='object'
  AND coalesce(creem_payment->>'mode','') IN ('test','prod')
  AND coalesce(creem_payment->>'accountId','') ~ '^cca_[A-Za-z0-9_-]{1,188}$'
  AND coalesce(creem_payment->>'moderationId','') ~ '^[A-Za-z0-9_-]{1,192}$'
  AND (creem_payment->>'debitId' IS NULL OR creem_payment->>'debitId' ~ '^cct_[A-Za-z0-9_-]{1,188}$')
  AND (submission_id IS NULL AND credit_state<>'settled' OR creem_payment->>'debitId' IS NOT NULL)
  AND (credit_state<>'refunded' OR coalesce(creem_payment->>'reversalId','') ~ '^cct_[A-Za-z0-9_-]{1,188}$')
 )
);

CREATE TABLE creem_wallet_orders (
 order_id uuid PRIMARY KEY REFERENCES orders(id) ON DELETE cascade,
 mode text NOT NULL,
 customer_id text NOT NULL,
 account_id text NOT NULL,
 credit_id text NOT NULL,
 CONSTRAINT creem_wallet_order_mode_check CHECK(mode IN ('test','prod')),
 CONSTRAINT creem_wallet_order_credit_unique UNIQUE (mode, credit_id)
);
ALTER TABLE creem_wallet_orders ENABLE ROW LEVEL SECURITY;

-- 旧执行器不会设置请求级钱包模式，不能领取或推进已付任务。
CREATE FUNCTION guard_creem_media_task_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF current_setting('framekoi.creem_worker_mode',true) IS DISTINCT FROM OLD.creem_payment->>'mode' THEN
  RETURN NULL;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER media_creem_worker_guard BEFORE UPDATE ON media_tasks
 FOR EACH ROW WHEN (OLD.creem_payment IS NOT NULL) EXECUTE FUNCTION guard_creem_media_task_update();

-- 删除作品时仅保留原账务凭证，不复制提示词、素材和结果地址。
CREATE TABLE creem_media_settlements (
 task_id uuid PRIMARY KEY,
 user_id uuid NOT NULL,
 payment jsonb NOT NULL,
 credits integer NOT NULL,
 credit_state text NOT NULL,
 provider_task_id text,
 settled_at timestamptz NOT NULL
);
ALTER TABLE creem_media_settlements ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION archive_creem_media_settlement() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.credit_state='reserved' THEN
  RAISE EXCEPTION 'creem_payment_pending' USING ERRCODE='23514';
 END IF;
 INSERT INTO creem_media_settlements(task_id,user_id,payment,credits,credit_state,provider_task_id,settled_at)
  VALUES(OLD.id,OLD.user_id,OLD.creem_payment,OLD.credits_quoted,OLD.credit_state,OLD.provider_task_id,OLD.updated_at);
 RETURN OLD;
END;
$$;
CREATE TRIGGER media_creem_settlement_archive BEFORE DELETE ON media_tasks
 FOR EACH ROW WHEN (OLD.creem_payment IS NOT NULL) EXECUTE FUNCTION archive_creem_media_settlement();
