DROP POLICY IF EXISTS "Rooms are readable by anyone with the code" ON public.mp_rooms;
DROP POLICY IF EXISTS "Picks are readable by anyone in the room" ON public.mp_picks;
DROP POLICY IF EXISTS "Picks can be added for a player in the room" ON public.mp_picks;

REVOKE ALL ON TABLE public.mp_rooms FROM anon, authenticated;
REVOKE ALL ON TABLE public.mp_picks FROM anon, authenticated;
GRANT ALL ON TABLE public.mp_rooms TO service_role;
GRANT ALL ON TABLE public.mp_picks TO service_role;

REVOKE ALL ON FUNCTION public.record_comeback(uuid, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mp_create_room(uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mp_join_room(text, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mp_start_draft(uuid, uuid, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mp_submit_pick(uuid, integer, uuid, text, text, boolean) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mp_timeout_pick(uuid, integer, uuid, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mp_register_player(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mp_record_match(uuid, uuid, uuid, text, text, integer, integer, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mp_apply_star(uuid, text, text) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.record_comeback(uuid, text, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.mp_create_room(uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.mp_join_room(text, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.mp_start_draft(uuid, uuid, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.mp_submit_pick(uuid, integer, uuid, text, text, boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.mp_timeout_pick(uuid, integer, uuid, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.mp_register_player(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.mp_record_match(uuid, uuid, uuid, text, text, integer, integer, text, text, text, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.mp_apply_star(uuid, text, text) TO service_role;