-- Add user ban flag for admin moderation
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'profiles'
  ) THEN
    ALTER TABLE public.profiles
      ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT false;

    ALTER TABLE public.profiles
      ALTER COLUMN is_banned SET DEFAULT false;

    UPDATE public.profiles
      SET is_banned = false
      WHERE is_banned IS NULL;
  ELSE
    RAISE NOTICE 'Table public.profiles does not exist. Skipping is_banned migration.';
  END IF;
END
$$;

