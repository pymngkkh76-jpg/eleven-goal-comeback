-- ROOMS
CREATE TABLE public.mp_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  host_device uuid NOT NULL,
  host_name text NOT NULL,
  guest_device uuid,
  guest_name text,
  status text NOT NULL DEFAULT 'lobby',
  team_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  started_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.mp_rooms TO anon, authenticated;
GRANT ALL ON public.mp_rooms TO service_role;
ALTER TABLE public.mp_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Rooms are readable by anyone with the code"
  ON public.mp_rooms FOR SELECT TO anon, authenticated USING (true);

-- PICKS
CREATE TABLE public.mp_picks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.mp_rooms(id) ON DELETE CASCADE,
  round int NOT NULL,
  device_id uuid NOT NULL,
  player_id text NOT NULL,
  slot text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, round, device_id)
);

CREATE INDEX mp_picks_room_idx ON public.mp_picks (room_id);

GRANT SELECT, INSERT ON public.mp_picks TO anon, authenticated;
GRANT ALL ON public.mp_picks TO service_role;
ALTER TABLE public.mp_picks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Picks are readable by anyone in the room"
  ON public.mp_picks FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Picks can be added for a player in the room"
  ON public.mp_picks FOR INSERT TO anon, authenticated
  WITH CHECK (
    round >= 0 AND round <= 10
    AND char_length(player_id) BETWEEN 1 AND 80
    AND slot IN ('GK','LB','LCB','RCB','RB','LCM','CDM','RCM','LW','ST','RW')
    AND EXISTS (
      SELECT 1 FROM public.mp_rooms r
      WHERE r.id = mp_picks.room_id
        AND r.status = 'drafting'
        AND (r.host_device = mp_picks.device_id OR r.guest_device = mp_picks.device_id)
    )
  );

-- ROOM LIFECYCLE FUNCTIONS
CREATE OR REPLACE FUNCTION public.mp_create_room(_device uuid, _name text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_name text := left(btrim(coalesce(_name, '')), 16);
  v_code text;
  v_row public.mp_rooms;
  i int := 0;
BEGIN
  IF _device IS NULL OR char_length(v_name) < 2 THEN
    RETURN jsonb_build_object('status','error','message','Enter a display name (2-16 characters).');
  END IF;

  LOOP
    i := i + 1;
    v_code := upper(substr(replace(replace(replace(encode(gen_random_bytes(12),'base64'),'/',''),'+',''),'=',''), 1, 6));
    EXIT WHEN char_length(v_code) = 6 AND NOT EXISTS (SELECT 1 FROM public.mp_rooms WHERE code = v_code);
    IF i > 25 THEN
      RETURN jsonb_build_object('status','error','message','Could not create a room, try again.');
    END IF;
  END LOOP;

  INSERT INTO public.mp_rooms (code, host_device, host_name)
  VALUES (v_code, _device, v_name)
  RETURNING * INTO v_row;

  RETURN jsonb_build_object('status','ok','room', to_jsonb(v_row));
END;
$$;

CREATE OR REPLACE FUNCTION public.mp_join_room(_code text, _device uuid, _name text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_name text := left(btrim(coalesce(_name, '')), 16);
  v_code text := upper(btrim(coalesce(_code, '')));
  v_row public.mp_rooms;
BEGIN
  IF _device IS NULL OR char_length(v_name) < 2 THEN
    RETURN jsonb_build_object('status','error','message','Enter a display name (2-16 characters).');
  END IF;

  SELECT * INTO v_row FROM public.mp_rooms WHERE code = v_code FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('status','error','message','No room found with that code.');
  END IF;

  IF v_row.host_device = _device THEN
    RETURN jsonb_build_object('status','ok','room', to_jsonb(v_row));
  END IF;

  IF v_row.guest_device IS NOT NULL AND v_row.guest_device <> _device THEN
    RETURN jsonb_build_object('status','error','message','That room is already full.');
  END IF;

  UPDATE public.mp_rooms
     SET guest_device = _device, guest_name = v_name, updated_at = now()
   WHERE id = v_row.id
   RETURNING * INTO v_row;

  RETURN jsonb_build_object('status','ok','room', to_jsonb(v_row));
END;
$$;

CREATE OR REPLACE FUNCTION public.mp_start_draft(_room uuid, _device uuid, _team_ids jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_row public.mp_rooms;
BEGIN
  SELECT * INTO v_row FROM public.mp_rooms WHERE id = _room FOR UPDATE;
  IF NOT FOUND OR v_row.host_device <> _device THEN
    RETURN jsonb_build_object('status','error','message','Only the host can start the draft.');
  END IF;
  IF v_row.guest_device IS NULL THEN
    RETURN jsonb_build_object('status','error','message','Waiting for an opponent.');
  END IF;
  IF v_row.status = 'drafting' THEN
    RETURN jsonb_build_object('status','ok','room', to_jsonb(v_row));
  END IF;

  UPDATE public.mp_rooms
     SET status = 'drafting', team_ids = _team_ids, started_at = now(), updated_at = now()
   WHERE id = v_row.id
   RETURNING * INTO v_row;

  RETURN jsonb_build_object('status','ok','room', to_jsonb(v_row));
END;
$$;

GRANT EXECUTE ON FUNCTION public.mp_create_room(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mp_join_room(text, uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mp_start_draft(uuid, uuid, jsonb) TO anon, authenticated;

ALTER PUBLICATION supabase_realtime ADD TABLE public.mp_rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.mp_picks;
ALTER TABLE public.mp_rooms REPLICA IDENTITY FULL;
ALTER TABLE public.mp_picks REPLICA IDENTITY FULL;