CREATE TABLE public.mp_live_penalties (
  room_id uuid NOT NULL REFERENCES public.mp_rooms(id) ON DELETE CASCADE,
  generation integer NOT NULL,
  event_index integer NOT NULL CHECK (event_index >= 0),
  minute integer NOT NULL CHECK (minute >= 0),
  event_kind text NOT NULL CHECK (event_kind IN ('pen-goal','pen-miss')),
  attack_side text NOT NULL CHECK (attack_side IN ('host','guest')),
  taker_id text,
  outcome text CHECK (outcome IN ('goal','save')),
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, generation, event_index)
);
GRANT ALL ON public.mp_live_penalties TO service_role;
ALTER TABLE public.mp_live_penalties ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trusted service manages live penalties" ON public.mp_live_penalties FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TABLE public.mp_live_penalty_choices (
  room_id uuid NOT NULL,
  generation integer NOT NULL,
  event_index integer NOT NULL,
  side text NOT NULL CHECK (side IN ('host','guest')),
  direction text NOT NULL CHECK (direction IN ('L','C','R')),
  taker_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, generation, event_index, side),
  FOREIGN KEY (room_id, generation, event_index)
    REFERENCES public.mp_live_penalties(room_id, generation, event_index) ON DELETE CASCADE
);
GRANT ALL ON public.mp_live_penalty_choices TO service_role;
ALTER TABLE public.mp_live_penalty_choices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trusted service manages live penalty choices" ON public.mp_live_penalty_choices FOR ALL TO service_role USING (true) WITH CHECK (true);