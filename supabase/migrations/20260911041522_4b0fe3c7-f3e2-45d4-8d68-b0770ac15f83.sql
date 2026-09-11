CREATE POLICY "Trusted service manages multiplayer rooms"
ON public.mp_rooms
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Trusted service manages multiplayer picks"
ON public.mp_picks
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);