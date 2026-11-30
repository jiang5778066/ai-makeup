-- 通过单个事务在 FrameKoi 正式 Supabase 安装。凭据和作业由受控发布另行配置。
SET LOCAL lock_timeout = '5s';

CREATE ROLE framekoi_media_cron LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
GRANT framekoi_media_cron TO CURRENT_USER WITH INHERIT FALSE, SET TRUE;
CREATE EXTENSION pg_cron;

CREATE SCHEMA framekoi_media_cron_private;
CREATE SCHEMA framekoi_media_cron_entry;
REVOKE ALL ON SCHEMA framekoi_media_cron_private, framekoi_media_cron_entry
  FROM PUBLIC, anon, authenticated, service_role;
CREATE EXTENSION http WITH SCHEMA framekoi_media_cron_private;

CREATE TABLE framekoi_media_cron_private.config (
  singleton boolean PRIMARY KEY CHECK (singleton),
  bearer text NOT NULL CHECK (bearer ~ '^([0-9a-f]{2}){32,64}$'),
  creem_mode text NOT NULL CHECK (creem_mode IN ('test', 'prod')),
  valid_until timestamptz NOT NULL
);
REVOKE ALL ON TABLE framekoi_media_cron_private.config FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION framekoi_media_cron_entry.wake() RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $wake$
DECLARE
  credential text;
  reply framekoi_media_cron_private.http_response;
  processed jsonb;
BEGIN
  -- 与应用领取条件一致。此处只判断是否需要唤醒，任务归属和租约由应用事务决定。
  SELECT config.bearer INTO credential
  FROM framekoi_media_cron_private.config AS config
  WHERE config.singleton AND config.valid_until > clock_timestamp()
    AND EXISTS (
      SELECT 1 FROM public.media_tasks AS task
      WHERE task.next_action_at <= now()
        AND (task.lease_expires_at IS NULL OR task.lease_expires_at <= now())
        AND task.credit_state = 'reserved'
        AND task.status IN ('reserved', 'submitting', 'waiting', 'storing', 'reconciling')
        AND (task.status <> 'reconciling' OR task.reconcile_stage IS DISTINCT FROM 'submission'
          OR task.error_code IS DISTINCT FROM 'provider_unknown' OR task.provider_task_id IS NOT NULL
          OR task.result_locator IS NOT NULL)
        AND (task.creem_payment IS NULL OR task.creem_payment->>'mode' = config.creem_mode)
    );
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  BEGIN
    PERFORM framekoi_media_cron_private.http_set_curlopt('CURLOPT_SSL_VERIFYHOST', '2');
    PERFORM framekoi_media_cron_private.http_set_curlopt('CURLOPT_SSL_VERIFYPEER', '1');
    PERFORM framekoi_media_cron_private.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '5000');
    PERFORM framekoi_media_cron_private.http_set_curlopt('CURLOPT_TIMEOUT_MS', '100000');
    SELECT * INTO STRICT reply FROM framekoi_media_cron_private.http(ROW(
      'POST', 'https://www.framekoi.com/api/internal/media/step',
      ARRAY[framekoi_media_cron_private.http_header('Authorization', 'Bearer ' || credential)],
      'application/json', '{}'
    )::framekoi_media_cron_private.http_request);
    IF reply.status = 200 THEN
      processed := reply.content::jsonb->'processed';
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'FrameKoi 媒体步骤请求异常';
  END;

  IF reply.status IS DISTINCT FROM 200 THEN
    RAISE EXCEPTION USING MESSAGE = 'FrameKoi 媒体步骤返回失败状态', DETAIL = coalesce(reply.status::text, 'unknown');
  END IF;
  IF jsonb_typeof(processed) IS DISTINCT FROM 'boolean' THEN
    RAISE EXCEPTION 'FrameKoi 媒体步骤缺少有效回执';
  END IF;
  RETURN true;
END;
$wake$;

REVOKE ALL ON FUNCTION framekoi_media_cron_entry.wake() FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA cron, framekoi_media_cron_entry TO framekoi_media_cron;
GRANT EXECUTE ON FUNCTION framekoi_media_cron_entry.wake() TO framekoi_media_cron;
