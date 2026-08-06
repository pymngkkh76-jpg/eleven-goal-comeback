REVOKE EXECUTE ON FUNCTION public.record_comeback(uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_comeback(uuid, text, text, text) TO service_role;