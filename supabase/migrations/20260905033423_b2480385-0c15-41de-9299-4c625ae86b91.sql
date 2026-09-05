-- clear historic duplicate reservations from earlier test rooms
DELETE FROM public.mp_picks p
 USING public.mp_picks q
 WHERE p.room_id = q.room_id AND p.round = q.round AND p.player_id = q.player_id
   AND p.created_at > q.created_at;
DELETE FROM public.mp_picks p
 USING public.mp_picks q
 WHERE p.room_id = q.room_id AND p.round = q.round AND p.device_id = q.device_id
   AND p.created_at > q.created_at;

-- one pick per player per round, and a player can only be reserved once per round
CREATE UNIQUE INDEX IF NOT EXISTS mp_picks_room_round_device_key
  ON public.mp_picks (room_id, round, device_id);
CREATE UNIQUE INDEX IF NOT EXISTS mp_picks_room_round_player_key
  ON public.mp_picks (room_id, round, player_id);

-- all writes now go through the security-definer routines below
DROP POLICY IF EXISTS "Picks can be added for a player in the room" ON public.mp_picks;

CREATE OR REPLACE FUNCTION public.mp_submit_pick(
  _room uuid, _round integer, _device uuid, _player_id text, _slot text
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_room public.mp_rooms;
  v_existing public.mp_picks;
BEGIN
  IF _round < 0 OR _round > 10 OR _device IS NULL
     OR char_length(coalesce(_player_id,'')) NOT BETWEEN 1 AND 80
     OR _slot NOT IN ('GK','LB','LCB','RCB','RB','LCM','CDM','RCM','LW','ST','RW') THEN
    RETURN jsonb_build_object('status','error','message','Invalid pick.');
  END IF;

  SELECT * INTO v_room FROM public.mp_rooms WHERE id = _room;
  IF NOT FOUND OR v_room.status <> 'drafting'
     OR (v_room.host_device <> _device AND coalesce(v_room.guest_device, '00000000-0000-0000-0000-000000000000'::uuid) <> _device) THEN
    RETURN jsonb_build_object('status','error','message','You are not in this draft.');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(_room::text || ':' || _round::text, 0));

  SELECT * INTO v_existing FROM public.mp_picks
   WHERE room_id = _room AND round = _round AND device_id = _device;
  IF FOUND THEN
    RETURN jsonb_build_object('status','ok','player_id',v_existing.player_id,'slot',v_existing.slot);
  END IF;

  IF EXISTS (SELECT 1 FROM public.mp_picks
              WHERE room_id = _room AND round = _round AND player_id = _player_id) THEN
    RETURN jsonb_build_object('status','taken','message','Your opponent got there first.');
  END IF;

  INSERT INTO public.mp_picks (room_id, round, device_id, player_id, slot)
  VALUES (_room, _round, _device, _player_id, _slot);

  RETURN jsonb_build_object('status','ok','player_id',_player_id,'slot',_slot);
END;
$$;

-- _candidates: ordered jsonb array of {"player_id":"..","slot":".."}, best first
CREATE OR REPLACE FUNCTION public.mp_timeout_pick(
  _room uuid, _round integer, _device uuid, _candidates jsonb
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_room public.mp_rooms;
  v_existing public.mp_picks;
  v_cand jsonb;
  v_pid text;
  v_slot text;
BEGIN
  IF _round < 0 OR _round > 10 OR _device IS NULL OR jsonb_typeof(_candidates) <> 'array' THEN
    RETURN jsonb_build_object('status','error','message','Invalid auto pick.');
  END IF;

  SELECT * INTO v_room FROM public.mp_rooms WHERE id = _room;
  IF NOT FOUND OR v_room.status <> 'drafting'
     OR (v_room.host_device <> _device AND coalesce(v_room.guest_device, '00000000-0000-0000-0000-000000000000'::uuid) <> _device) THEN
    RETURN jsonb_build_object('status','error','message','Not part of this draft.');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(_room::text || ':' || _round::text, 0));

  SELECT * INTO v_existing FROM public.mp_picks
   WHERE room_id = _room AND round = _round AND device_id = _device;
  IF FOUND THEN
    RETURN jsonb_build_object('status','ok','player_id',v_existing.player_id,'slot',v_existing.slot);
  END IF;

  FOR v_cand IN SELECT * FROM jsonb_array_elements(_candidates) LOOP
    v_pid := v_cand->>'player_id';
    v_slot := v_cand->>'slot';
    IF v_pid IS NULL OR v_slot NOT IN ('GK','LB','LCB','RCB','RB','LCM','CDM','RCM','LW','ST','RW') THEN
      CONTINUE;
    END IF;
    IF EXISTS (SELECT 1 FROM public.mp_picks
                WHERE room_id = _room AND round = _round AND player_id = v_pid) THEN
      CONTINUE;
    END IF;
    INSERT INTO public.mp_picks (room_id, round, device_id, player_id, slot)
    VALUES (_room, _round, _device, v_pid, v_slot);
    RETURN jsonb_build_object('status','ok','player_id',v_pid,'slot',v_slot);
  END LOOP;

  RETURN jsonb_build_object('status','error','message','No eligible player available.');
END;
$$;

GRANT EXECUTE ON FUNCTION public.mp_submit_pick(uuid, integer, uuid, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mp_timeout_pick(uuid, integer, uuid, jsonb) TO anon, authenticated;