ALTER TABLE public.mp_rooms ADD COLUMN IF NOT EXISTS mode text NOT NULL DEFAULT 'classic' CHECK (mode IN ('classic','ucl'));

CREATE OR REPLACE FUNCTION public.mp_create_room(_device uuid, _name text, _code text, _mode text DEFAULT 'classic')
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_name text := left(btrim(coalesce(_name, '')), 16);
  v_code text := upper(btrim(coalesce(_code, '')));
  v_mode text := coalesce(_mode, 'classic');
  v_row public.mp_rooms;
BEGIN
  IF _device IS NULL OR char_length(v_name) < 2 THEN
    RETURN jsonb_build_object('status','error','message','Enter a display name (2-16 characters).');
  END IF;

  IF v_code !~ '^[A-Z0-9]{6}$' THEN
    RETURN jsonb_build_object('status','error','message','Unable to create room. Please try again.');
  END IF;

  IF v_mode NOT IN ('classic','ucl') THEN
    v_mode := 'classic';
  END IF;

  IF EXISTS (SELECT 1 FROM public.mp_rooms WHERE code = v_code) THEN
    RETURN jsonb_build_object('status','taken','message','Unable to create room. Please try again.');
  END IF;

  BEGIN
    INSERT INTO public.mp_rooms (code, host_device, host_name, mode)
    VALUES (v_code, _device, v_name, v_mode)
    RETURNING * INTO v_row;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('status','taken','message','Unable to create room. Please try again.');
  END;

  RETURN jsonb_build_object('status','ok','room', to_jsonb(v_row));
END;
$function$