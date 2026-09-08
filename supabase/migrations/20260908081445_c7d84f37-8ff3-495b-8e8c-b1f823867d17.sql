DROP INDEX IF EXISTS public.mp_picks_room_round_player_key;

DROP FUNCTION IF EXISTS public.mp_submit_pick(uuid, integer, uuid, text, text);

CREATE OR REPLACE FUNCTION public.mp_submit_pick(
  _room uuid, _round integer, _device uuid, _player_id text, _slot text, _shared boolean DEFAULT false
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

  IF NOT coalesce(_shared, false) AND EXISTS (
      SELECT 1 FROM public.mp_picks
       WHERE room_id = _room AND round = _round AND player_id = _player_id) THEN
    RETURN jsonb_build_object('status','taken','message','Your opponent got there first.');
  END IF;

  INSERT INTO public.mp_picks (room_id, round, device_id, player_id, slot)
  VALUES (_room, _round, _device, _player_id, _slot);

  RETURN jsonb_build_object('status','ok','player_id',_player_id,'slot',_slot);
END;
$$;

GRANT EXECUTE ON FUNCTION public.mp_submit_pick(uuid, integer, uuid, text, text, boolean) TO anon, authenticated;