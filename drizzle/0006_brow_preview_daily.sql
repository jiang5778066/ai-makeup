-- 只存北京时间的日汇总，不保留账号、设备或原始事件。
CREATE TABLE public.brow_preview_daily (
  day date NOT NULL,
  locale text NOT NULL CONSTRAINT brow_preview_daily_locale CHECK (locale IN ('en', 'zh-CN')),
  source text NOT NULL CONSTRAINT brow_preview_daily_source CHECK (source IN ('sample', 'photo', 'camera')),
  total bigint NOT NULL,
  PRIMARY KEY (day, locale, source)
);
ALTER TABLE public.brow_preview_daily ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.brow_preview_daily FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE public.brow_preview_daily FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE public.brow_preview_daily FROM authenticated;
  END IF;
END
$$;
