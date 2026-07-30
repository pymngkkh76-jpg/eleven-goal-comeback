CREATE TABLE public.history_entries (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username text NOT NULL,
  username_key text GENERATED ALWAYS AS (lower(username)) STORED,
  motm_name text NOT NULL,
  motm_nation text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT history_username_format CHECK (username ~ '^[A-Za-z0-9_]{3,16}$'),
  CONSTRAINT history_motm_name_len CHECK (char_length(motm_name) BETWEEN 1 AND 80),
  CONSTRAINT history_motm_nation_len CHECK (char_length(motm_nation) BETWEEN 1 AND 60)
);

CREATE UNIQUE INDEX history_entries_username_key_uniq ON public.history_entries (username_key);
CREATE INDEX history_entries_created_at_idx ON public.history_entries (created_at DESC);

GRANT SELECT, INSERT ON public.history_entries TO anon;
GRANT SELECT, INSERT ON public.history_entries TO authenticated;
GRANT ALL ON public.history_entries TO service_role;

ALTER TABLE public.history_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read the history board"
  ON public.history_entries FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Anyone can claim a place"
  ON public.history_entries FOR INSERT TO anon, authenticated WITH CHECK (true);