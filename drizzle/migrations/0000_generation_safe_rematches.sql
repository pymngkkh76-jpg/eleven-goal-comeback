ALTER TABLE public.mp_rooms ADD COLUMN generation integer NOT NULL DEFAULT 0, ADD COLUMN rematch_requests integer NOT NULL DEFAULT 0, ADD COLUMN rematch_request_id uuid, ADD COLUMN rematch_requested_at timestamptz, ADD COLUMN host_seen_at timestamptz, ADD COLUMN guest_seen_at timestamptz;
ALTER TABLE public.mp_matches ADD COLUMN generation integer NOT NULL DEFAULT 0;
ALTER TABLE public.mp_matches DROP CONSTRAINT mp_matches_room_id_key;
CREATE UNIQUE INDEX mp_matches_room_generation_key ON public.mp_matches(room_id,generation);
CREATE OR REPLACE FUNCTION public.mp_record_generation(_room uuid,_host_device uuid,_guest_device uuid,_host_name text,_guest_name text,_host_score integer,_guest_score integer,_winner text,_host_star_name text DEFAULT NULL,_host_star_nation text DEFAULT NULL,_guest_star_name text DEFAULT NULL,_guest_star_nation text DEFAULT NULL,_generation integer DEFAULT 0)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.mp_rooms; h public.mp_players; g public.mp_players; w uuid;
BEGIN
 SELECT * INTO r FROM public.mp_rooms WHERE id=_room FOR UPDATE;
 IF NOT FOUND OR r.host_device IS DISTINCT FROM _host_device OR r.guest_device IS DISTINCT FROM _guest_device OR r.generation<>_generation OR _host_device=_guest_device OR _winner NOT IN ('host','guest','draw') OR _host_score NOT BETWEEN 0 AND 30 OR _guest_score NOT BETWEEN 0 AND 30 THEN RETURN jsonb_build_object('status','error','message','Invalid or stale match.'); END IF;
 IF EXISTS(SELECT 1 FROM public.mp_matches WHERE room_id=_room AND generation=_generation) THEN RETURN jsonb_build_object('status','ok','recorded',false); END IF;
 IF r.status<>'drafting' OR (SELECT count(*) FROM public.mp_picks WHERE room_id=_room)<>22 OR (SELECT max(created_at) FROM public.mp_picks WHERE room_id=_room)+interval '20 seconds'>now() THEN RETURN jsonb_build_object('status','error','message','Match is not complete.'); END IF;
 SELECT * INTO h FROM public.mp_players WHERE device_id=_host_device;
 SELECT * INTO g FROM public.mp_players WHERE device_id=_guest_device;
 IF h.id IS NULL OR g.id IS NULL THEN RETURN jsonb_build_object('status','error','message','Missing player identity.'); END IF;
 w:=CASE _winner WHEN 'host' THEN h.id WHEN 'guest' THEN g.id ELSE NULL END;
 INSERT INTO public.mp_matches(room_id,generation,host_player,guest_player,host_name,guest_name,host_score,guest_score,winner_player,motm_name,motm_nation) VALUES(_room,_generation,h.id,g.id,left(_host_name,16),left(_guest_name,16),_host_score,_guest_score,w,left(_host_star_name,80),left(_host_star_nation,60));
 UPDATE public.mp_players SET games=games+1,wins=wins+CASE WHEN id=w THEN 1 ELSE 0 END,losses=losses+CASE WHEN w IS NOT NULL AND id<>w THEN 1 ELSE 0 END,draws=draws+CASE WHEN w IS NULL THEN 1 ELSE 0 END,current_streak=CASE WHEN id=w THEN current_streak+1 WHEN w IS NULL THEN current_streak ELSE 0 END,best_streak=CASE WHEN id=w THEN greatest(best_streak,current_streak+1) ELSE best_streak END,updated_at=now() WHERE id IN(h.id,g.id);
 PERFORM public.mp_apply_star(h.id,_host_star_name,_host_star_nation);
 PERFORM public.mp_apply_star(g.id,_guest_star_name,_guest_star_nation);
 UPDATE public.mp_rooms SET status='completed' WHERE id=_room;
 RETURN jsonb_build_object('status','ok','recorded',true);
END; $$;
REVOKE ALL ON FUNCTION public.mp_record_generation(uuid,uuid,uuid,text,text,integer,integer,text,text,text,text,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mp_record_generation(uuid,uuid,uuid,text,text,integer,integer,text,text,text,text,text,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.mp_pick_generation(_room uuid,_generation integer,_round integer,_device uuid,_player_id text,_slot text,_shared boolean) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r public.mp_rooms; BEGIN SELECT * INTO r FROM public.mp_rooms WHERE id=_room FOR UPDATE; IF NOT FOUND OR r.generation<>_generation THEN RETURN jsonb_build_object('status','error','message','Stale draft.'); END IF; RETURN public.mp_submit_pick(_room,_round,_device,_player_id,_slot,_shared); END; $$;
REVOKE ALL ON FUNCTION public.mp_pick_generation(uuid,integer,integer,uuid,text,text,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mp_pick_generation(uuid,integer,integer,uuid,text,text,boolean) TO service_role;
CREATE OR REPLACE FUNCTION public.mp_room_snapshot(_room uuid,_device uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r public.mp_rooms; p jsonb; BEGIN SELECT * INTO r FROM public.mp_rooms WHERE id=_room FOR UPDATE; IF NOT FOUND OR (_device<>r.host_device AND _device IS DISTINCT FROM r.guest_device) THEN RETURN NULL; END IF; UPDATE public.mp_rooms SET host_seen_at=CASE WHEN _device=r.host_device THEN now() ELSE host_seen_at END,guest_seen_at=CASE WHEN _device=r.guest_device THEN now() ELSE guest_seen_at END WHERE id=_room RETURNING * INTO r; SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.round),'[]') INTO p FROM public.mp_picks x WHERE room_id=_room; RETURN jsonb_build_object('room',to_jsonb(r),'picks',p); END; $$;
REVOKE ALL ON FUNCTION public.mp_room_snapshot(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mp_room_snapshot(uuid,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.mp_rematch(_room uuid,_device uuid,_generation integer,_action text,_request uuid,_teams jsonb DEFAULT '[]') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r public.mp_rooms; BEGIN
 SELECT * INTO r FROM public.mp_rooms WHERE id=_room FOR UPDATE;
 IF NOT FOUND OR (_device<>r.host_device AND _device IS DISTINCT FROM r.guest_device) OR r.generation<>_generation THEN RETURN jsonb_build_object('status','error','message','Stale request.'); END IF;
 IF _action='leave' THEN UPDATE public.mp_rooms SET status='closed',rematch_request_id=NULL WHERE id=_room RETURNING * INTO r; RETURN jsonb_build_object('status','ok','room',to_jsonb(r)); END IF;
 IF r.status<>'completed' OR r.guest_device IS NULL THEN RETURN jsonb_build_object('status','error','message','Match is not complete.'); END IF;
 IF _action='request' THEN
 IF _device<>r.host_device THEN RETURN jsonb_build_object('status','error','message','Only host may request.'); END IF;
 IF r.rematch_request_id IS NOT NULL AND r.rematch_requested_at>now()-interval '30 seconds' THEN RETURN jsonb_build_object('status','ok','room',to_jsonb(r)); END IF;
 IF r.rematch_requests>=3 THEN RETURN jsonb_build_object('status','error','message','Three requests used.'); END IF;
 IF coalesce(r.guest_seen_at,'epoch')<now()-interval '30 seconds' THEN RETURN jsonb_build_object('status','error','message','Opponent has left.'); END IF;
 UPDATE public.mp_rooms SET rematch_requests=rematch_requests+1,rematch_request_id=_request,rematch_requested_at=now() WHERE id=_room RETURNING * INTO r;
 ELSIF _action IN('accept','decline') THEN
 IF _device IS DISTINCT FROM r.guest_device OR _request IS DISTINCT FROM r.rematch_request_id OR r.rematch_request_id IS NULL OR r.rematch_requested_at<now()-interval '30 seconds' OR coalesce(r.host_seen_at,'epoch')<now()-interval '30 seconds' THEN RETURN jsonb_build_object('status','error','message','Request expired.'); END IF;
 IF _action='decline' THEN UPDATE public.mp_rooms SET rematch_request_id=NULL WHERE id=_room RETURNING * INTO r;
 ELSE IF jsonb_array_length(_teams)<>11 THEN RETURN jsonb_build_object('status','error','message','Invalid draft.'); END IF;
 DELETE FROM public.mp_picks WHERE room_id=_room;
 UPDATE public.mp_rooms SET generation=generation+1,status='drafting',team_ids=_teams,started_at=now(),rematch_requests=0,rematch_request_id=NULL,rematch_requested_at=NULL WHERE id=_room RETURNING * INTO r;
 END IF;
 ELSE RETURN jsonb_build_object('status','error','message','Invalid action.'); END IF;
 RETURN jsonb_build_object('status','ok','room',to_jsonb(r)); END; $$;
REVOKE ALL ON FUNCTION public.mp_rematch(uuid,uuid,integer,text,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mp_rematch(uuid,uuid,integer,text,uuid,jsonb) TO service_role;