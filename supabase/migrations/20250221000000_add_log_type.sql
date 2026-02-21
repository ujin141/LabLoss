-- Add log_type for strategy backtesting (Pro feature)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'logs'
  ) THEN
    ALTER TABLE public.logs
      ADD COLUMN IF NOT EXISTS log_type TEXT DEFAULT 'trade';

    ALTER TABLE public.logs
      DROP CONSTRAINT IF EXISTS logs_log_type_check;

    ALTER TABLE public.logs
      ADD CONSTRAINT logs_log_type_check CHECK (log_type IN ('trade', 'backtest'));
  ELSE
    RAISE NOTICE 'Table public.logs does not exist. Skipping log_type migration.';
  END IF;
END
$$;
