CREATE TABLE public.mp_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL UNIQUE,
  permanent_name text NOT NULL,
  permanent_name_key text NOT NULL UNIQUE,
  wins integer NOT NULL DEFAULT 0,
  losses integer NOT NULL DEFAULT 0,
  draws integer NOT NULL DEFAULT 0,
  games integer NOT NULL DEFAULT 0,
  current_streak integer NOT NULL DEFAULT 0,
  best_streak integer NOT NULL DEFAULT 0,
  fav_player_name text,
  fav_player_nation text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.mp_players TO anon, authenticated;
GRANT ALL ON public.mp_players TO service_role;
ALTER TABLE public.mp_players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read the Hall of Rivals" ON public.mp_players FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.mp_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL UNIQUE,
  host_player uuid NOT NULL REFERENCES public.mp_players(id) ON DELETE CASCADE,
  guest_player uuid NOT NULL REFERENCES public.mp_players(id) ON DELETE CASCADE,
  host_name text NOT NULL,
  guest_name text NOT NULL,
  host_score integer NOT NULL,
  guest_score integer NOT NULL,
  winner_player uuid REFERENCES public.mp_players(id) ON DELETE SET NULL,
  motm_name text,
  motm_nation text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.mp_matches TO anon, authenticated;
GRANT ALL ON public.mp_matches TO service_role;
ALTER TABLE public.mp_matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read friend match records" ON public.mp_matches FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX mp_matches_host_idx ON public.mp_matches (host_player);
CREATE INDEX mp_matches_guest_idx ON public.mp_matches (guest_player);

CREATE TABLE public.mp_player_stars (
  player_id uuid NOT NULL REFERENCES public.mp_players(id) ON DELETE CASCADE,
  star_name text NOT NULL,
  star_nation text NOT NULL,
  appearance_count integer NOT NULL DEFAULT 1,
  first_recorded_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, star_name, star_nation)
);
GRANT ALL ON public.mp_player_stars TO service_role;
ALTER TABLE public.mp_player_stars ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Backend maintains rival star frequencies" ON public.mp_player_stars FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.mp_register_player(_device uuid, _name text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := btrim(coalesce(_name, ''));
  v_row public.mp_players;
BEGIN
  IF _device IS NULL THEN
    RETURN jsonb_build_object('status','error','message','Missing device id.');
  END IF;

  SELECT * INTO v_row FROM public.mp_players WHERE device_id = _device;
  IF FOUND THEN
    RETURN jsonb_build_object('status','ok','player', to_jsonb(v_row));
  END IF;

  IF v_name !~ '^[A-Za-z0-9 _-]{2,16}$' THEN
    RETURN jsonb_build_object('status','error','message','Use 2–16 letters, numbers, spaces, - or _.');
  END IF;

  IF EXISTS (SELECT 1 FROM public.mp_players WHERE permanent_name_key = lower(v_name)) THEN
    RETURN jsonb_build_object('status','taken','message','That name is already taken. Please choose another.');
  END IF;

  BEGIN
    INSERT INTO public.mp_players (device_id, permanent_name, permanent_name_key)
    VALUES (_device, v_name, lower(v_name))
    RETURNING * INTO v_row;
  EXCEPTION WHEN unique_violation THEN
    SELECT * INTO v_row FROM public.mp_players WHERE device_id = _device;
    IF FOUND THEN
      RETURN jsonb_build_object('status','ok','player', to_jsonb(v_row));
    END IF;
    RETURN jsonb_build_object('status','taken','message','That name is already taken. Please choose another.');
  END;

  RETURN jsonb_build_object('status','ok','player', to_jsonb(v_row));
END;
$$;

CREATE OR REPLACE FUNCTION public.mp_apply_star(_player uuid, _name text, _nation text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := left(nullif(btrim(coalesce(_name,'')), ''), 80);
  v_nation text := left(nullif(btrim(coalesce(_nation,'')), ''), 60);
  v_fav record;
BEGIN
  IF v_name IS NULL OR v_nation IS NULL THEN RETURN; END IF;

  INSERT INTO public.mp_player_stars (player_id, star_name, star_nation)
  VALUES (_player, v_name, v_nation)
  ON CONFLICT (player_id, star_name, star_nation)
  DO UPDATE SET appearance_count = public.mp_player_stars.appearance_count + 1, updated_at = now();

  SELECT star_name, star_nation INTO v_fav
  FROM public.mp_player_stars
  WHERE player_id = _player
  ORDER BY appearance_count DESC, first_recorded_at ASC, star_name ASC
  LIMIT 1;

  UPDATE public.mp_players
     SET fav_player_name = v_fav.star_name,
         fav_player_nation = v_fav.star_nation,
         updated_at = now()
   WHERE id = _player;
END;
$$;

CREATE OR REPLACE FUNCTION public.mp_record_match(
  _room uuid,
  _host_device uuid,
  _guest_device uuid,
  _host_name text,
  _guest_name text,
  _host_score integer,
  _guest_score integer,
  _winner text,
  _host_star_name text DEFAULT NULL,
  _host_star_nation text DEFAULT NULL,
  _guest_star_name text DEFAULT NULL,
  _guest_star_nation text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_host public.mp_players;
  v_guest public.mp_players;
  v_winner uuid;
  v_room public.mp_rooms;
BEGIN
  IF _room IS NULL OR _host_device IS NULL OR _guest_device IS NULL
     OR _host_device = _guest_device
     OR _host_score IS NULL OR _guest_score IS NULL
     OR _host_score < 0 OR _guest_score < 0
     OR _host_score > 30 OR _guest_score > 30
     OR _winner NOT IN ('host','guest','draw') THEN
    RETURN jsonb_build_object('status','error','message','Invalid match record.');
  END IF;

  SELECT * INTO v_room FROM public.mp_rooms WHERE id = _room;
  IF NOT FOUND
     OR v_room.host_device <> _host_device
     OR coalesce(v_room.guest_device, '00000000-0000-0000-0000-000000000000'::uuid) <> _guest_device THEN
    RETURN jsonb_build_object('status','error','message','Unknown match.');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('mp_record_match:' || _room::text, 0));

  IF EXISTS (SELECT 1 FROM public.mp_matches WHERE room_id = _room) THEN
    RETURN jsonb_build_object('status','ok','recorded', false);
  END IF;

  SELECT * INTO v_host FROM public.mp_players WHERE device_id = _host_device;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('status','error','message','Host has no permanent name yet.');
  END IF;
  SELECT * INTO v_guest FROM public.mp_players WHERE device_id = _guest_device;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('status','error','message','Opponent has no permanent name yet.');
  END IF;

  v_winner := CASE _winner WHEN 'host' THEN v_host.id WHEN 'guest' THEN v_guest.id ELSE NULL END;

  INSERT INTO public.mp_matches (
    room_id, host_player, guest_player, host_name, guest_name,
    host_score, guest_score, winner_player, motm_name, motm_nation
  ) VALUES (
    _room, v_host.id, v_guest.id,
    left(btrim(coalesce(_host_name, v_host.permanent_name)), 16),
    left(btrim(coalesce(_guest_name, v_guest.permanent_name)), 16),
    _host_score, _guest_score, v_winner,
    left(nullif(btrim(coalesce(_host_star_name,'')),''), 80),
    left(nullif(btrim(coalesce(_host_star_nation,'')),''), 60)
  );

  UPDATE public.mp_players SET
    games = games + 1,
    wins = wins + CASE WHEN _winner = 'host' THEN 1 ELSE 0 END,
    losses = losses + CASE WHEN _winner = 'guest' THEN 1 ELSE 0 END,
    draws = draws + CASE WHEN _winner = 'draw' THEN 1 ELSE 0 END,
    current_streak = CASE WHEN _winner = 'host' THEN current_streak + 1 WHEN _winner = 'guest' THEN 0 ELSE current_streak END,
    best_streak = CASE WHEN _winner = 'host' AND current_streak + 1 > best_streak THEN current_streak + 1 ELSE best_streak END,
    updated_at = now()
  WHERE id = v_host.id;

  UPDATE public.mp_players SET
    games = games + 1,
    wins = wins + CASE WHEN _winner = 'guest' THEN 1 ELSE 0 END,
    losses = losses + CASE WHEN _winner = 'host' THEN 1 ELSE 0 END,
    draws = draws + CASE WHEN _winner = 'draw' THEN 1 ELSE 0 END,
    current_streak = CASE WHEN _winner = 'guest' THEN current_streak + 1 WHEN _winner = 'host' THEN 0 ELSE current_streak END,
    best_streak = CASE WHEN _winner = 'guest' AND current_streak + 1 > best_streak THEN current_streak + 1 ELSE best_streak END,
    updated_at = now()
  WHERE id = v_guest.id;

  PERFORM public.mp_apply_star(v_host.id, _host_star_name, _host_star_nation);
  PERFORM public.mp_apply_star(v_guest.id, _guest_star_name, _guest_star_nation);

  RETURN jsonb_build_object('status','ok','recorded', true);
END;
$$;