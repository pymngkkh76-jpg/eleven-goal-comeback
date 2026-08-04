-- Fresh start
DELETE FROM public.history_entries;

CREATE TABLE public.legends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL UNIQUE,
  legend_name text NOT NULL,
  legend_name_key text NOT NULL UNIQUE,
  comeback_count integer NOT NULL DEFAULT 1,
  latest_motm_name text NOT NULL,
  latest_motm_nation text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT legends_name_format CHECK (legend_name ~ '^[A-Za-z0-9_]{3,16}$'),
  CONSTRAINT legends_motm_name_len CHECK (char_length(latest_motm_name) BETWEEN 1 AND 80),
  CONSTRAINT legends_motm_nation_len CHECK (char_length(latest_motm_nation) BETWEEN 1 AND 60)
);

GRANT SELECT ON public.legends TO anon, authenticated;
GRANT ALL ON public.legends TO service_role;

ALTER TABLE public.legends ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read the Hall of Legends"
ON public.legends FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.record_comeback(
  _device_id uuid,
  _legend_name text,
  _motm_name text,
  _motm_nation text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := btrim(coalesce(_legend_name, ''));
  v_motm text := btrim(coalesce(_motm_name, ''));
  v_nation text := btrim(coalesce(_motm_nation, ''));
  v_row public.legends;
BEGIN
  IF _device_id IS NULL THEN
    RETURN jsonb_build_object('status', 'error', 'message', 'Missing device id.');
  END IF;
  v_motm := left(nullif(v_motm, ''), 80);
  v_nation := left(nullif(v_nation, ''), 60);
  IF v_motm IS NULL OR v_nation IS NULL THEN
    RETURN jsonb_build_object('status', 'error', 'message', 'Missing Man of the Match.');
  END IF;

  SELECT * INTO v_row FROM public.legends WHERE device_id = _device_id;

  IF FOUND THEN
    UPDATE public.legends
       SET comeback_count = comeback_count + 1,
           latest_motm_name = v_motm,
           latest_motm_nation = v_nation,
           updated_at = now()
     WHERE id = v_row.id
     RETURNING * INTO v_row;
    RETURN jsonb_build_object('status', 'updated', 'legend_name', v_row.legend_name, 'comeback_count', v_row.comeback_count);
  END IF;

  IF v_name !~ '^[A-Za-z0-9_]{3,16}$' THEN
    RETURN jsonb_build_object('status', 'error', 'message', 'Use 3–16 letters, numbers or underscores.');
  END IF;

  IF EXISTS (SELECT 1 FROM public.legends WHERE legend_name_key = lower(v_name)) THEN
    RETURN jsonb_build_object('status', 'taken', 'message', 'That Legend Name already exists. Please choose another.');
  END IF;

  BEGIN
    INSERT INTO public.legends (device_id, legend_name, legend_name_key, latest_motm_name, latest_motm_nation)
    VALUES (_device_id, v_name, lower(v_name), v_motm, v_nation)
    RETURNING * INTO v_row;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('status', 'taken', 'message', 'That Legend Name already exists. Please choose another.');
  END;

  RETURN jsonb_build_object('status', 'created', 'legend_name', v_row.legend_name, 'comeback_count', v_row.comeback_count);
END;
$$;

REVOKE ALL ON FUNCTION public.record_comeback(uuid, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_comeback(uuid, text, text, text) TO anon, authenticated, service_role;