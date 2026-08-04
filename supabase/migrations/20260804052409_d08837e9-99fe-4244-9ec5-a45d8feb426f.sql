-- Normalize username_key server-side so clients cannot spoof/bypass uniqueness
CREATE OR REPLACE FUNCTION public.history_entries_normalize()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.username := btrim(NEW.username);
  NEW.username_key := lower(NEW.username);
  NEW.motm_name := btrim(NEW.motm_name);
  NEW.motm_nation := btrim(NEW.motm_nation);
  NEW.created_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS history_entries_normalize_trg ON public.history_entries;
CREATE TRIGGER history_entries_normalize_trg
BEFORE INSERT ON public.history_entries
FOR EACH ROW EXECUTE FUNCTION public.history_entries_normalize();

-- Validation constraints
ALTER TABLE public.history_entries
  DROP CONSTRAINT IF EXISTS history_entries_username_format;
ALTER TABLE public.history_entries
  ADD CONSTRAINT history_entries_username_format
  CHECK (username ~ '^[A-Za-z0-9_]{3,16}$');

ALTER TABLE public.history_entries
  DROP CONSTRAINT IF EXISTS history_entries_motm_name_len;
ALTER TABLE public.history_entries
  ADD CONSTRAINT history_entries_motm_name_len
  CHECK (char_length(motm_name) BETWEEN 1 AND 80);

ALTER TABLE public.history_entries
  DROP CONSTRAINT IF EXISTS history_entries_motm_nation_len;
ALTER TABLE public.history_entries
  ADD CONSTRAINT history_entries_motm_nation_len
  CHECK (char_length(motm_nation) BETWEEN 1 AND 60);

-- Replace the always-true insert policy with a validated one
DROP POLICY IF EXISTS "Anyone can claim a place" ON public.history_entries;
CREATE POLICY "Claim a place with a valid entry"
ON public.history_entries
FOR INSERT
TO anon, authenticated
WITH CHECK (
  btrim(username) ~ '^[A-Za-z0-9_]{3,16}$'
  AND char_length(btrim(motm_name)) BETWEEN 1 AND 80
  AND char_length(btrim(motm_nation)) BETWEEN 1 AND 60
);