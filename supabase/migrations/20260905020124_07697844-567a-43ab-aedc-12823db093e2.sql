DROP FUNCTION IF EXISTS public.mp_create_room(uuid, text);

CREATE OR REPLACE FUNCTION public.mp_create_room(_device uuid, _name text, _code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_name text := left(btrim(coalesce(_name, '')), 16);
  v_code text := upper(btrim(coalesce(_code, '')));
  v_row public.mp_rooms;
BEGIN
  IF _device IS NULL OR char_length(v_name) < 2 THEN
    RETURN jsonb_build_object('status','error','message','Enter a display name (2-16 characters).');
  END IF;

  IF v_code !~ '^[A-Z0-9]{6}$' THEN
    RETURN jsonb_build_object('status','error','message','Unable to create room. Please try again.');
  END IF;

  IF EXISTS (SELECT 1 FROM public.mp_rooms WHERE code = v_code) THEN
    RETURN jsonb_build_object('status','taken','message','Unable to create room. Please try again.');
  END IF;

  BEGIN
    INSERT INTO public.mp_rooms (code, host_device, host_name)
    VALUES (v_code, _device, v_name)
    RETURNING * INTO v_row;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('status','taken','message','Unable to create room. Please try again.');
  END;

  RETURN jsonb_build_object('status','ok','room', to_jsonb(v_row));
END;
$function$;
