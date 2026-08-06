ALTER TABLE public.legends
  ADD COLUMN favourite_player_name text,
  ADD COLUMN favourite_player_nation text;

CREATE TABLE public.legend_motm_counts (
  legend_id uuid NOT NULL REFERENCES public.legends(id) ON DELETE CASCADE,
  motm_name text NOT NULL,
  motm_nation text NOT NULL,
  appearance_count integer NOT NULL DEFAULT 1 CHECK (appearance_count > 0),
  first_recorded_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (legend_id, motm_name, motm_nation)
);
GRANT ALL ON public.legend_motm_counts TO service_role;
ALTER TABLE public.legend_motm_counts ENABLE ROW LEVEL SECURITY;

INSERT INTO public.legend_motm_counts (legend_id, motm_name, motm_nation, appearance_count, first_recorded_at, updated_at)
SELECT id, latest_motm_name, latest_motm_nation, 1, created_at, updated_at
FROM public.legends;

UPDATE public.legends
SET favourite_player_name = latest_motm_name,
    favourite_player_nation = latest_motm_nation;

ALTER TABLE public.legends
  ALTER COLUMN favourite_player_name SET NOT NULL,
  ALTER COLUMN favourite_player_nation SET NOT NULL;

CREATE INDEX legend_motm_counts_favourite_idx
  ON public.legend_motm_counts (legend_id, appearance_count DESC, first_recorded_at ASC);

CREATE OR REPLACE FUNCTION public.record_comeback(_device_id uuid, _legend_name text, _motm_name text, _motm_nation text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_name text := btrim(coalesce(_legend_name, ''));
  v_motm text := left(nullif(btrim(coalesce(_motm_name, '')), ''), 80);
  v_nation text := left(nullif(btrim(coalesce(_motm_nation, '')), ''), 60);
  v_row public.legends;
  v_favourite record;
BEGIN
  IF _device_id IS NULL THEN
    RETURN jsonb_build_object('status', 'error', 'message', 'Missing device id.');
  END IF;
  IF v_motm IS NULL OR v_nation IS NULL THEN
    RETURN jsonb_build_object('status', 'error', 'message', 'Missing Man of the Match.');
  END IF;

  SELECT * INTO v_row
  FROM public.legends
  WHERE device_id = _device_id
  FOR UPDATE;

  IF FOUND THEN
    UPDATE public.legends
       SET comeback_count = comeback_count + 1,
           latest_motm_name = v_motm,
           latest_motm_nation = v_nation,
           updated_at = now()
     WHERE id = v_row.id
     RETURNING * INTO v_row;
  ELSE
    IF v_name !~ '^[A-Za-z0-9_]{3,16}$' THEN
      RETURN jsonb_build_object('status', 'error', 'message', 'Use 3–16 letters, numbers or underscores.');
    END IF;

    IF EXISTS (SELECT 1 FROM public.legends WHERE legend_name_key = lower(v_name)) THEN
      RETURN jsonb_build_object('status', 'taken', 'message', 'That Legend Name already exists. Please choose another.');
    END IF;

    BEGIN
      INSERT INTO public.legends (
        device_id, legend_name, legend_name_key, comeback_count,
        latest_motm_name, latest_motm_nation,
        favourite_player_name, favourite_player_nation
      )
      VALUES (
        _device_id, v_name, lower(v_name), 1,
        v_motm, v_nation, v_motm, v_nation
      )
      RETURNING * INTO v_row;
    EXCEPTION WHEN unique_violation THEN
      RETURN jsonb_build_object('status', 'taken', 'message', 'That Legend Name already exists. Please choose another.');
    END;
  END IF;

  INSERT INTO public.legend_motm_counts (
    legend_id, motm_name, motm_nation, appearance_count, first_recorded_at, updated_at
  )
  VALUES (v_row.id, v_motm, v_nation, 1, now(), now())
  ON CONFLICT (legend_id, motm_name, motm_nation)
  DO UPDATE SET appearance_count = public.legend_motm_counts.appearance_count + 1,
                updated_at = now();

  SELECT motm_name, motm_nation
    INTO v_favourite
  FROM public.legend_motm_counts
  WHERE legend_id = v_row.id
  ORDER BY appearance_count DESC, first_recorded_at ASC, motm_name ASC
  LIMIT 1;

  UPDATE public.legends
     SET favourite_player_name = v_favourite.motm_name,
         favourite_player_nation = v_favourite.motm_nation
   WHERE id = v_row.id
   RETURNING * INTO v_row;

  RETURN jsonb_build_object(
    'status', CASE WHEN v_row.comeback_count = 1 THEN 'created' ELSE 'updated' END,
    'legend_name', v_row.legend_name,
    'comeback_count', v_row.comeback_count
  );
END;
$function$;