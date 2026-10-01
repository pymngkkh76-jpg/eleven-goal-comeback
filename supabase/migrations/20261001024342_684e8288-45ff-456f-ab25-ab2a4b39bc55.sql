REVOKE EXECUTE ON FUNCTION public.mp_create_room(uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mp_create_room(uuid, text, text, text) TO service_role;