CREATE TABLE public.mp_shootouts (
  room_id uuid NOT NULL REFERENCES public.mp_rooms(id) ON DELETE CASCADE,
  generation integer NOT NULL,
  first_side text NOT NULL CHECK (first_side IN ('host','guest')),
  host_takers jsonb,
  guest_takers jsonb,
  kicks jsonb NOT NULL DEFAULT '[]'::jsonb,
  kick_count integer NOT NULL DEFAULT 0,
  winner text CHECK (winner IN ('host','guest')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, generation)
);
GRANT ALL ON public.mp_shootouts TO service_role;
ALTER TABLE public.mp_shootouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trusted service manages shootouts" ON public.mp_shootouts FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TABLE public.mp_shootout_choices (
  room_id uuid NOT NULL,
  generation integer NOT NULL,
  kick_index integer NOT NULL CHECK (kick_index >= 0),
  side text NOT NULL CHECK (side IN ('host','guest')),
  direction text NOT NULL CHECK (direction IN ('L','C','R')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, generation, kick_index, side),
  FOREIGN KEY (room_id, generation) REFERENCES public.mp_shootouts(room_id, generation) ON DELETE CASCADE
);
GRANT ALL ON public.mp_shootout_choices TO service_role;
ALTER TABLE public.mp_shootout_choices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trusted service manages shootout choices" ON public.mp_shootout_choices FOR ALL TO service_role USING (true) WITH CHECK (true);