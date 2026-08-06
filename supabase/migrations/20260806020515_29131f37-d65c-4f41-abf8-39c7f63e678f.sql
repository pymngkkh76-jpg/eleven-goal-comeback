CREATE POLICY "Backend maintains MOTM frequencies"
ON public.legend_motm_counts
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

REVOKE EXECUTE ON FUNCTION public.record_comeback(uuid, text, text, text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.record_comeback(uuid, text, text, text) TO anon, service_role;