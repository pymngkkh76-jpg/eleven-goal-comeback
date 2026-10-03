-- Drop only the obsolete three-argument overload; the mode-aware
-- four-argument version used by the app is untouched.
DROP FUNCTION IF EXISTS public.mp_create_room(uuid, text, text);