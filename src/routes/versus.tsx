import { commentary, matchStats, timelineItems, type TeamStats } from "@/game/matchStats";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Flag } from "@/components/Flag";
import { Pitch } from "@/components/Pitch";
import { OpponentRibbon } from "@/components/OpponentRibbon";
import { Button } from "@/components/ui/button";
import { ShareResult } from "@/components/ShareResult";
import { Crest } from "@/components/Crest";
import { Rating, ScorerList, Section, Shell, Stat, badgeFor } from "@/components/GameUI";
import type { Player, Team } from "@/game/data";
import {
  UCL_PLAYER_BY_ID,
  UCL_TEAM_BY_ID,
  generateUclDraft,
  uclHistoricalOf,
  uclSquadHistorical,
  uclStrengthOf,
  uclTeamCrest,
  type MultiplayerMode,
} from "@/game/ucl/adapter";
import { candidateClubConnections } from "@/game/ucl/chemistry";
import { traitOf } from "@/game/ucl/traits";
import { UCL_CLUB_BY_ID, type UclHistoricalPlayer } from "@/game/ucl/data";
import {
  SLOTS,
  availableSlots,
  isEssentialFor,
  generateDraft,
  strengthOf,
  type MatchEvent,
  type MatchResult,
  type SlotId,
  type Squad,
} from "@/game/engine";
import {
  PLAYER_BY_ID,
  fromPerspective,
  seedFrom,
  simulateVersus,
  teamById,
  versusCopy,
  type Side,
} from "@/game/versus";
import {
  createRoom,
  fetchPicks,
  fetchRoom,
  fetchSnapshot,
  rematch,
  getDeviceId,
  getDisplayName,
  joinRoom,
  setDisplayName,
  startDraft,
  submitPick,
  subscribeRoom,
  validateDisplayName,
  type Pick,
  type Room,
} from "@/lib/multiplayer";
import {
  fetchMyPlayer,
  recordMatch,
  registerPlayer,
  starOf,
  validatePermanentName,
  type RivalPlayer,
} from "@/lib/rivals";

export const Route = createFileRoute("/versus")({
  head: () => ({
    meta: [
      { title: "Play vs Enemy — The Comeback" },
      {
        name: "description",
        content:
          "Draft head-to-head against a friend. Same eleven clubs, take your time, one winner.",
      },
      { property: "og:title", content: "Play vs Enemy — The Comeback" },
      {
        property: "og:description",
        content: "Same clubs. Steal his stars and break his chemistry.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Versus,
});

const REVEAL_MS = 1900;
const KICKOFF_SECONDS = 10;
/** Wall-clock milliseconds per simulated minute (90 minutes ≈ 9 seconds). */
const MS_PER_MINUTE = 100;
const FULL_TIME_HOLD_MS = 1800;

type Stage = "menu" | "lobby" | "draft" | "review" | "match" | "end";

function squadFrom(picks: Pick[]): Squad {
  const squad: Squad = {};
  for (const p of picks) {
    const player = PLAYER_BY_ID[p.player_id] ?? UCL_PLAYER_BY_ID[p.player_id];
    if (player) squad[p.slot] = player;
  }
  return squad;
}

function Versus() {
  const [name, setName] = useState("");
  const [nameSaved, setNameSaved] = useState(false);
  const [mode, setMode] = useState<MultiplayerMode>("classic");
  const [stage, setStage] = useState<Stage>("menu");
  const [room, setRoom] = useState<Room | null>(null);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [device, setDevice] = useState("");
  const [perm, setPerm] = useState<RivalPlayer | null>(null);
  const [permLoaded, setPermLoaded] = useState(false);
  const generationRef = useRef(0);
  generationRef.current = room?.generation ?? 0;
  const activeRoomRef = useRef(room?.id);
  activeRoomRef.current = room?.id;

  useEffect(() => {
    setDevice(getDeviceId());
    // Restore the temporary game name from this device so it survives matches
    // and reloads; the permanent name is never overwritten.
    const saved = getDisplayName();
    if (saved) {
      setName(saved);
      setNameSaved(true);
    }
    fetchMyPlayer()
      .then((p) => {
        if (p) {
          setPerm(p);
          if (!getDisplayName()) setName(p.permanent_name);
        }
      })
      .catch(() => undefined)
      .finally(() => setPermLoaded(true));
  }, []);

  const refresh = useCallback(async (roomId: string) => {
    const snapshot = await fetchSnapshot(roomId);
    if (
      !snapshot ||
      (activeRoomRef.current && activeRoomRef.current !== roomId) ||
      snapshot.room.generation < generationRef.current
    )
      return;
    generationRef.current = snapshot.room.generation;
    setRoom(snapshot.room);
    setPicks(snapshot.picks);
  }, []);

  useEffect(() => {
    if (!room) return;
    const unsub = subscribeRoom(
      room.id,
      (r) => setRoom(r),
      () => void refresh(room.id),
    );
    const poll = setInterval(() => void refresh(room.id).catch(() => undefined), 4000);
    return () => {
      unsub();
      clearInterval(poll);
    };
  }, [room?.id, refresh]);

  useEffect(() => {
    if (!room) return;
    if (room.status === "closed") {
      setError("This room has closed.");
      setRoom(null);
      setPicks([]);
      setStage("menu");
      return;
    }
    if (room.status === "drafting" && (stage === "lobby" || stage === "menu")) setStage("draft");
  }, [room?.status, stage]);

  const priorGeneration = useRef(room?.generation ?? 0);
  useEffect(() => {
    if (room && room.generation > priorGeneration.current) setStage("draft");
    priorGeneration.current = room?.generation ?? 0;
  }, [room?.generation]);

  if (!permLoaded) {
    return (
      <Shell>
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Loading…</p>
      </Shell>
    );
  }

  if (!perm) {
    return (
      <PermanentGate
        onSaved={(p) => {
          setPerm(p);
          setName(p.permanent_name);
        }}
      />
    );
  }

  if (!nameSaved) {
    return (
      <NameGate
        initial={name || perm.permanent_name}
        permanent={perm.permanent_name}
        onSave={(v) => {
          setDisplayName(v);
          setName(v);
          setNameSaved(true);
        }}
      />
    );
  }

  if (stage === "menu" || !room) {
    return (
      <Menu
        name={name}
        mode={mode}
        onModeChange={setMode}
        error={error}
        onEditName={() => setNameSaved(false)}
        onCreate={async () => {
          setError(null);
          const res = await createRoom(name, mode);
          if (res.error) return setError(res.error);
          setRoom(res.room!);
          setPicks([]);
          setStage("lobby");
        }}
        onJoin={async (code) => {
          setError(null);
          const res = await joinRoom(code, name);
          if (res.error) return setError(res.error);
          setRoom(res.room!);
          await refresh(res.room!.id);
          setStage(res.room!.status === "drafting" ? "draft" : "lobby");
        }}
      />
    );
  }

  const me: Side = room.host_device === device ? "home" : "away";
  const myName = me === "home" ? room.host_name : (room.guest_name ?? name);
  const oppName = me === "home" ? (room.guest_name ?? "Opponent") : room.host_name;
  const oppDevice = me === "home" ? room.guest_device : room.host_device;

  if (stage === "lobby") {
    return (
      <Lobby
        room={room}
        isHost={me === "home"}
        error={error}
        onStart={async () => {
          setError(null);
          const teams = room.mode === "ucl" ? generateUclDraft() : generateDraft();
          const res = await startDraft(
            room.id,
            teams.map((t) => t.id),
          );
          if (res.error) return setError(res.error);
          setRoom(res.room!);
          setStage("draft");
        }}
        onLeave={() => {
          void rematch(room, "leave");
          setRoom(null);
          setStage("menu");
        }}
      />
    );
  }

  const teams = room.team_ids
    .map((id) => teamById(id) ?? UCL_TEAM_BY_ID[id])
    .filter(Boolean) as Team[];
  if (teams.length !== 11) {
    return (
      <Shell>
        <p className="text-sm text-muted-foreground">Preparing the draft…</p>
      </Shell>
    );
  }

  return (
    <DraftRoom
      key={`${room.id}:${room.generation}`}
      room={room}
      teams={teams}
      picks={picks}
      me={me}
      device={device}
      oppDevice={oppDevice}
      myName={myName}
      oppName={oppName}
      stage={stage}
      setStage={setStage}
      onPicked={() => void refresh(room.id)}
    />
  );
}

/* ---------------- name gate ---------------- */

function PermanentGate({ onSaved }: { onSaved: (p: RivalPlayer) => void }) {
  const [value, setValue] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const problem = validatePermanentName(value);
    if (problem) return setErr(problem);
    setBusy(true);
    const res = await registerPlayer(value);
    setBusy(false);
    if (res.player) return onSaved(res.player);
    setErr(res.error ?? "Could not save your name.");
  };

  return (
    <Shell>
      <div className="animate-screen">
        <p className="text-[10px] uppercase tracking-[0.4em] text-gold-soft/70">Friend Mode</p>
        <h1 className="text-gradient-gold mt-3 font-display text-3xl font-bold">
          ENTER YOUR PERMANENT GAME NAME
        </h1>
        <p className="mt-3 text-sm text-foreground/70">
          This name is yours for good — every win, loss and streak is recorded against it in the
          Hall of Rivals. You are asked only once.
        </p>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={16}
          placeholder="Permanent name"
          className="mt-6 w-full rounded-md border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-gold"
        />
        {err && <p className="mt-2 text-[11px] text-destructive">{err}</p>}
        <button
          disabled={busy}
          onClick={() => void save()}
          className="btn-gold mt-5 w-full rounded-md py-4 font-display text-sm font-bold uppercase disabled:opacity-50"
        >
          {busy ? "Saving…" : "Claim Name"}
        </button>
        <Link
          to="/"
          className="btn-ghost-gold mt-3 block rounded-md py-3 text-center text-[11px] font-medium uppercase"
        >
          Home
        </Link>
      </div>
    </Shell>
  );
}

function NameGate({
  initial,
  permanent,
  onSave,
}: {
  initial: string;
  permanent: string;
  onSave: (v: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  return (
    <Shell>
      <div className="animate-screen">
        <h1 className="text-gradient-gold font-display text-3xl font-bold">Play vs Enemy</h1>
        <p className="mt-2 text-sm text-foreground/70">
          Pick the name your opponent sees this game. Your record always stays with{" "}
          <span className="text-gold">{permanent}</span>.
        </p>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={16}
          placeholder="Display name"
          className="mt-6 w-full rounded-md border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-gold"
        />
        {err && <p className="mt-2 text-[11px] text-destructive">{err}</p>}
        <button
          onClick={() => {
            const problem = validateDisplayName(value);
            if (problem) return setErr(problem);
            onSave(value.trim());
          }}
          className="btn-gold mt-5 w-full rounded-md py-4 font-display text-sm font-bold uppercase"
        >
          Continue
        </button>
        <Link
          to="/"
          className="btn-ghost-gold mt-3 block rounded-md py-3 text-center text-[11px] font-medium uppercase"
        >
          Home
        </Link>
        <Link
          to="/rivals"
          className="btn-ghost-gold mt-3 block rounded-md py-3 text-center text-[11px] font-medium uppercase"
        >
          Hall of Rivals
        </Link>
      </div>
    </Shell>
  );
}

/* ---------------- menu ---------------- */

function Menu({
  name,
  mode,
  onModeChange,
  error,
  onCreate,
  onJoin,
  onEditName,
}: {
  name: string;
  mode: MultiplayerMode;
  onModeChange: (m: MultiplayerMode) => void;
  error: string | null;
  onCreate: () => Promise<void>;
  onJoin: (code: string) => Promise<void>;
  onEditName: () => void;
}) {
  const [joinMode, setJoinMode] = useState<"idle" | "join">("idle");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };

  return (
    <Shell>
      <div className="animate-screen">
        <h1 className="text-gradient-gold font-display text-3xl font-bold">Play vs Enemy</h1>
        <p className="mt-2 text-sm text-foreground/70">
          Playing as <span className="text-gold">{name}</span> ·{" "}
          <button onClick={onEditName} className="underline underline-offset-2">
            change
          </button>
        </p>

        <div className="glass-card mt-8 grid grid-cols-2 gap-1 rounded-lg p-1">
          {(["classic", "ucl"] as MultiplayerMode[]).map((m) => (
            <button
              key={m}
              disabled={busy}
              onClick={() => onModeChange(m)}
              className={`rounded-md py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${
                mode === m ? "bg-gold text-background" : "text-muted-foreground hover:text-gold"
              }`}
            >
              {m === "classic" ? "Classic Mode" : "UCL Mode"}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-3">
          <button
            disabled={busy}
            onClick={() => void run(onCreate)}
            className="btn-gold w-full rounded-md py-4 font-display text-sm font-bold uppercase"
          >
            Create Room
          </button>

          {joinMode === "idle" ? (
            <button
              onClick={() => setJoinMode("join")}
              className="btn-ghost-gold w-full rounded-md py-4 text-[11px] font-medium uppercase"
            >
              Join Room
            </button>
          ) : (
            <div className="glass-card rounded-lg p-4">
              <p className="text-[10px] uppercase tracking-[0.3em] text-gold">Room code</p>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={6}
                placeholder="AB72KD"
                className="mt-3 w-full rounded-md border border-border bg-background/60 px-4 py-3 text-center font-display text-2xl tracking-[0.3em] outline-none focus:border-gold"
              />
              <button
                disabled={busy || code.length < 6}
                onClick={() => void run(() => onJoin(code))}
                className="btn-gold mt-3 w-full rounded-md py-3 font-display text-xs font-bold uppercase disabled:opacity-50"
              >
                Join
              </button>
            </div>
          )}
        </div>

        {error && <p className="mt-4 text-center text-[12px] text-destructive">{error}</p>}

        <Link
          to="/"
          className="btn-ghost-gold mt-8 block rounded-md py-3 text-center text-[11px] font-medium uppercase"
        >
          Home
        </Link>
        <Button
          asChild
          variant="ghost"
          className="btn-ghost-gold mt-3 h-auto w-full py-3 text-[11px] uppercase"
        >
          <Link to="/rivals">Hall of Rivals</Link>
        </Button>
      </div>
    </Shell>
  );
}

/* ---------------- lobby ---------------- */

function Lobby({
  room,
  isHost,
  error,
  onStart,
  onLeave,
}: {
  room: Room;
  isHost: boolean;
  error: string | null;
  onStart: () => Promise<void>;
  onLeave: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const both = Boolean(room.guest_device);

  const share = async () => {
    const url = `${window.location.origin}/versus`;
    const text = `Join my draft on The Comeback — room code ${room.code} · ${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "The Comeback", text });
        return;
      } catch {
        /* dismissed */
      }
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
  };

  return (
    <Shell>
      <div className="animate-screen text-center">
        <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Room Code</p>
        <p className="text-gradient-gold mt-3 font-display text-5xl font-black tracking-[0.25em]">
          {room.code}
        </p>
        {room.mode === "ucl" && (
          <p className="ucl-accent mt-2 text-[10px] uppercase tracking-[0.35em]">UCL Night</p>
        )}

        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => {
              void navigator.clipboard.writeText(room.code);
              setCopied(true);
            }}
            className="btn-ghost-gold rounded-md px-6 py-3 text-[11px] font-medium uppercase"
          >
            {copied ? "Copied" : "Copy Code"}
          </button>
          <button
            onClick={() => void share()}
            className="btn-ghost-gold rounded-md px-6 py-3 text-[11px] font-medium uppercase"
          >
            Share
          </button>
        </div>

        <div className="mt-10 space-y-3 text-left">
          <LobbyRow name={room.host_name} ready />
          {room.guest_name ? (
            <LobbyRow name={room.guest_name} ready />
          ) : (
            <div className="glass-card flex items-center gap-3 rounded-lg px-4 py-4">
              <span className="h-2 w-2 animate-pulse rounded-full bg-gold" />
              <span className="text-sm text-foreground/60">Waiting for opponent…</span>
            </div>
          )}
        </div>

        {error && <p className="mt-4 text-[12px] text-destructive">{error}</p>}

        {isHost ? (
          <button
            disabled={!both}
            onClick={() => void onStart()}
            className="btn-gold mt-8 w-full rounded-md py-4 font-display text-sm font-bold uppercase disabled:opacity-40"
          >
            Start Draft
          </button>
        ) : (
          <p className="mt-8 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            {both ? "Waiting for the host to start…" : "Waiting…"}
          </p>
        )}

        <button
          onClick={onLeave}
          className="mt-6 text-[10px] uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold"
        >
          Leave Room
        </button>
      </div>
    </Shell>
  );
}

function LobbyRow({ name, ready }: { name: string; ready: boolean }) {
  return (
    <div className="glass-card flex items-center gap-3 rounded-lg px-4 py-4">
      <span className="font-display text-base text-foreground">{name}</span>
      {ready && <span className="ml-auto text-gold">✓</span>}
    </div>
  );
}

/* ---------------- draft ---------------- */

function DraftRoom({
  room,
  teams,
  picks,
  me,
  device,
  oppDevice,
  myName,
  oppName,
  stage,
  setStage,
  onPicked,
}: {
  room: Room;
  teams: Team[];
  picks: Pick[];
  me: Side;
  device: string;
  oppDevice: string | null;
  myName: string;
  oppName: string;
  stage: Stage;
  setStage: (s: Stage) => void;
  onPicked: () => void;
}) {
  const myPicks = useMemo(
    () => picks.filter((p) => p.device_id === device).sort((a, b) => a.round - b.round),
    [picks, device],
  );
  const oppPicks = useMemo(
    () => picks.filter((p) => p.device_id !== device).sort((a, b) => a.round - b.round),
    [picks, device],
  );
  const round = Math.min(myPicks.length, oppPicks.length);

  const ucl = room.mode === "ucl";
  const mySquad = useMemo(() => squadFrom(myPicks), [myPicks]);
  const oppSquad = useMemo(() => squadFrom(oppPicks), [oppPicks]);
  const myStrength = useMemo(
    () => (ucl ? uclStrengthOf(mySquad) : strengthOf(mySquad)),
    [ucl, mySquad],
  );
  const oppStrength = useMemo(
    () => (ucl ? uclStrengthOf(oppSquad) : strengthOf(oppSquad)),
    [ucl, oppSquad],
  );
  const myUclDrafted = useMemo(() => (ucl ? uclSquadHistorical(mySquad) : []), [ucl, mySquad]);

  const myPickThisRound = myPicks.find((p) => p.round === round) ?? null;
  const oppPickThisRound = oppPicks.find((p) => p.round === round) ?? null;

  const [reveal, setReveal] = useState<{ round: number; mine: Player; theirs: Player } | null>(
    null,
  );
  const revealedRef = useRef(-1);
  const [picking, setPicking] = useState<Player | null>(null);
  const [now, setNow] = useState(Date.now());

  // Reveal both selections the moment the round completes.
  useEffect(() => {
    const done = Math.min(myPicks.length, oppPicks.length) - 1;
    if (done < 0 || revealedRef.current >= done) return;
    const mine =
      PLAYER_BY_ID[myPicks[done]?.player_id ?? ""] ??
      UCL_PLAYER_BY_ID[myPicks[done]?.player_id ?? ""];
    const theirs =
      PLAYER_BY_ID[oppPicks[done]?.player_id ?? ""] ??
      UCL_PLAYER_BY_ID[oppPicks[done]?.player_id ?? ""];
    if (!mine || !theirs) return;
    revealedRef.current = done;
    setPicking(null);
    setReveal({ round: done, mine, theirs });
  }, [myPicks, oppPicks]);

  // The reveal lives for exactly REVEAL_MS and then clears itself, whatever
  // else re-renders in the meantime. It can never block the draft.
  useEffect(() => {
    if (!reveal) return;
    const t = setTimeout(() => {
      setReveal((cur) => (cur && cur.round === reveal.round ? null : cur));
    }, REVEAL_MS);
    return () => clearTimeout(t);
  }, [reveal?.round]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 150);
    return () => clearInterval(t);
  }, []);

  const team = teams[Math.min(round, 10)];
  const pickingCrest = picking ? uclTeamCrest(picking) : null;
  const future = teams.slice(round + 1);
  const myUsed = useMemo(
    () => new Set((Object.values(mySquad) as Player[]).map((p) => p.name)),
    [mySquad],
  );

  const send = useCallback(
    async (p: Player, slot: SlotId, forDevice: string, shared = false) => {
      await submitPick(room.id, round, forDevice, p.id, slot, shared, room.generation);
      onPicked();
    },
    [room.id, room.generation, round, onPicked],
  );

  useEffect(() => {
    if (round > 10 && stage === "draft" && !reveal) setStage("review");
  }, [round, stage, reveal, setStage]);

  /* ----- post-draft ----- */

  // A stable fingerprint of the completed draft. The room polls every few
  // seconds, so without this the simulation object would be rebuilt on every
  // refresh and the match clock would restart from 0'.
  const draftKey = useMemo(() => {
    if (myPicks.length !== 11 || oppPicks.length !== 11) return "";
    const line = (list: Pick[]) => list.map((p) => `${p.round}:${p.player_id}:${p.slot}`).join("|");
    return `${line(myPicks)}#${line(oppPicks)}`;
  }, [myPicks, oppPicks]);

  const hostSquad = me === "home" ? mySquad : oppSquad;
  const guestSquad = me === "home" ? oppSquad : mySquad;
  const squadsRef = useRef({ hostSquad, guestSquad });
  squadsRef.current = { hostSquad, guestSquad };

  const versus = useMemo(() => {
    if (!draftKey) return null;
    const { hostSquad: h, guestSquad: g } = squadsRef.current;
    if (Object.keys(h).length !== 11 || Object.keys(g).length !== 11) return null;
    // Seeded by the room id only, so both devices simulate the identical match.
    // UCL mode feeds the hidden career-connection chemistry into the same
    // 120-200 strength pipeline instead of nationality chemistry.
    const chems = ucl ? { home: uclStrengthOf(h).chem, away: uclStrengthOf(g).chem } : null;
    return simulateVersus(h, g, seedFrom(`${room.id}:${room.generation}`), chems);
  }, [draftKey, room.id, room.generation, ucl]);
  const result = useMemo(() => (versus ? fromPerspective(versus, me) : null), [versus, me]);

  // Shared kickoff moment: 10 seconds after the final pick landed, which both
  // devices read from the same database timestamp.
  const kickoffAt = useMemo(() => {
    if (!draftKey) return 0;
    const last = Math.max(
      ...[...myPicks, ...oppPicks].map((p) => new Date(p.created_at).getTime() || 0),
    );
    return (Number.isFinite(last) && last > 0 ? last : Date.now()) + KICKOFF_SECONDS * 1000;
  }, [draftKey, myPicks, oppPicks]);

  const kickoffIn = Math.max(0, Math.ceil((kickoffAt - now) / 1000));

  useEffect(() => {
    if (stage === "review" && result && kickoffAt > 0 && now >= kickoffAt) setStage("match");
  }, [stage, result, kickoffAt, now, setStage]);

  if (stage === "review" && result) {
    return (
      <Shell ucl={ucl}>
        <div className="animate-screen">
          <h1 className="text-gradient-gold font-display text-3xl font-bold">Draft Complete</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {myName} vs {oppName}
          </p>
          <div className="mt-5">
            <OpponentRibbon name={oppName} squad={oppSquad} ucl={ucl} />
          </div>
          <div className="mt-5">
            <Pitch squad={mySquad} ucl={ucl} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Stat label="Team Rating" value={myStrength.rating} />
            <Stat label="Chemistry" value={myStrength.chem} />
          </div>
          <p className="mt-3 text-center text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            {oppName}: {oppStrength.rating} rating · {oppStrength.chem} chemistry
          </p>
          <div className="glass-card mt-8 w-full rounded-md py-4 text-center">
            <p className="text-[9px] uppercase tracking-[0.35em] text-muted-foreground">
              Kickoff in
            </p>
            <p className="text-gradient-gold font-display text-4xl font-bold tabular-nums">
              {kickoffIn}
            </p>
          </div>
        </div>
      </Shell>
    );
  }

  if (stage === "match" && result) {
    return (
      <VersusMatchView
        result={result}
        kickoffAt={kickoffAt}
        myName={myName}
        oppName={oppName}
        ucl={ucl}
        onDone={() => setStage("end")}
      />
    );
  }

  if (stage === "end" && result && versus) {
    return (
      <VersusEnd
        room={room}
        onRefresh={onPicked}
        result={result}
        mySquad={mySquad}
        oppSquad={oppSquad}
        myName={myName}
        oppName={oppName}
        ucl={ucl}
        rating={myStrength.rating}
        chem={myStrength.chem}
        record={{
          roomId: room.id,
          generation: room.generation,
          hostDevice: room.host_device,
          guestDevice: room.guest_device,
          hostName: room.host_name,
          guestName: room.guest_name ?? "Opponent",
          hostScore: versus.home,
          guestScore: versus.away,
          winner: versus.winner === "home" ? "host" : "guest",
          hostStar: starOf(hostSquad, versus.contributions),
          guestStar: starOf(guestSquad, versus.contributions),
        }}
      />
    );
  }

  return (
    <Shell ucl={ucl}>
      <div className="animate-screen">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.35em] text-gold-soft/70">
            {ucl ? "UCL Night · " : ""}Round {Math.min(round + 1, 11)} / 11
          </span>
          <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            {myPickThisRound ? "Waiting for opponent…" : "Take your time"}
          </span>
        </div>
        <div className="h-px w-full bg-border" />

        <div className="mt-4">
          <OpponentRibbon name={oppName} squad={oppSquad} ucl={ucl} />
        </div>

        <div key={team.id} className="animate-screen mt-5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            {team.club}
          </h1>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">{team.season}</p>

          <div className="mt-4 grid gap-2">
            {team.players.map((p, i) => {
              const taken = myUsed.has(p.name);
              const fits = taken ? [] : availableSlots(p, mySquad, future, myUsed);
              const stolen = oppPickThisRound?.player_id === p.id;
              const eligible = team.players.filter(
                (o) =>
                  o.id !== oppPickThisRound?.player_id &&
                  !myUsed.has(o.name) &&
                  availableSlots(o, mySquad, future, myUsed).length > 0,
              );
              // Essential-player exception: if he is the only remaining man who can
              // fill one of my empty slots, he stays available to me even after the
              // opponent has taken him.
              const essential = isEssentialFor(p, mySquad, [team, ...future], myUsed);
              const blocked = stolen && !essential && eligible.length > 0;
              const disabled = Boolean(myPickThisRound) || fits.length === 0 || blocked;
              return (
                <button
                  key={p.id}
                  disabled={disabled}
                  onClick={() => setPicking(p)}
                  style={{ animationDelay: `${i * 20}ms` }}
                  className={`glass-card animate-screen flex items-center gap-3 rounded-lg px-3 py-3 text-left transition-all duration-300 ${
                    disabled
                      ? "pointer-events-none cursor-not-allowed border-border/60 bg-muted/10 opacity-45 shadow-none grayscale [&_*]:!text-muted-foreground"
                      : "hover:-translate-y-0.5 hover:border-gold/60 hover:bg-secondary/40"
                  }`}
                >
                  {ucl ? (
                    <span className="flex w-6 shrink-0 justify-center">
                      <Crest src={uclTeamCrest(p) ?? ""} alt={p.club} size={22} />
                    </span>
                  ) : (
                    <Flag nation={p.nation} />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {p.name}
                      {ucl && traitOf(p)?.emoji}
                    </span>
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {blocked
                        ? `Taken by ${oppName}`
                        : taken
                          ? "Already Selected"
                          : fits.length === 0
                            ? "Unavailable"
                            : ucl
                              ? p.positions.join(" · ")
                              : `${p.positions.join(" · ")} · ${p.nation}`}
                    </span>
                  </span>
                  {ucl && <UclConnectionBadge player={p} drafted={myUclDrafted} />}
                  <Rating value={p.ovr} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-[10px] uppercase tracking-[0.3em]">
          <span className={myPickThisRound ? "text-gold" : "text-muted-foreground"}>
            {myName} {myPickThisRound ? "✓ Locked" : "…"}
          </span>
          <span className={oppPickThisRound ? "text-gold" : "text-muted-foreground"}>
            {oppName} {oppPickThisRound ? "✓ Locked" : "…"}
          </span>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[10px] uppercase tracking-[0.35em] text-muted-foreground">
            Your XI
          </p>
          {ucl && myUclDrafted.length > 0 && (
            <div className="mx-auto mb-2 flex max-w-[280px] justify-center gap-4 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              <span>
                Team Rating <span className="text-gold">{myStrength.rating}</span>
              </span>
              <span>
                Chemistry <span className="text-gold">{myStrength.chem}</span>
              </span>
            </div>
          )}
          <div className="mx-auto max-w-[280px]">
            <Pitch squad={mySquad} compact ucl={ucl} />
          </div>
        </div>
      </div>

      {picking && !myPickThisRound && (
        <div className="animate-fade-fast fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-4 backdrop-blur-sm sm:items-center">
          <div className="glass-card animate-pop w-full max-w-sm rounded-xl p-6">
            <p className="text-[10px] uppercase tracking-[0.35em] text-gold">Select position</p>
            <div className="mt-3 flex items-center gap-3">
              {ucl && pickingCrest ? (
                <Crest src={pickingCrest} alt={picking.club} size={28} />
              ) : (
                <Flag nation={picking.nation} size={28} />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold">
                  {picking.name}
                  {ucl && traitOf(picking)?.emoji}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {picking.club} {picking.season}
                </p>
              </div>
              <Rating value={picking.ovr} />
            </div>
            {ucl && <UclCareerBlock player={picking} drafted={myUclDrafted} />}
            {ucl && traitOf(picking) && (
              <p className="mt-2 text-sm text-gold">
                {traitOf(picking)?.emoji} {traitOf(picking)?.kind}
              </p>
            )}
            <div className="mt-5 grid grid-cols-2 gap-2">
              {availableSlots(picking, mySquad, future, myUsed).map((s, i) => (
                <button
                  key={s}
                  onClick={() => {
                    setPicking(null);
                    void send(
                      picking,
                      s,
                      device,
                      isEssentialFor(picking, mySquad, [team, ...future], myUsed),
                    );
                  }}
                  style={{ animationDelay: `${60 + i * 50}ms` }}
                  className="btn-gold animate-screen rounded-md py-3 font-display text-xs font-bold uppercase"
                >
                  {SLOTS.find((x) => x.id === s)!.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setPicking(null)}
              className="mt-4 w-full text-[10px] uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold"
            >
              Back
            </button>
          </div>
        </div>
      )}

      {reveal && (
        <div className="animate-fade-fast fixed inset-0 z-50 flex items-center justify-center bg-background/85 p-6 backdrop-blur-sm">
          <div className="glass-card animate-pop w-full max-w-sm rounded-xl p-6 text-center">
            <p className="text-[10px] uppercase tracking-[0.35em] text-gold">
              Round {reveal.round + 1} reveal
            </p>
            <RevealRow label={`${myName} selected`} player={reveal.mine} ucl={ucl} />
            <RevealRow label={`${oppName} selected`} player={reveal.theirs} ucl={ucl} />
          </div>
        </div>
      )}
    </Shell>
  );
}

function RevealRow({
  label,
  player,
  ucl = false,
}: {
  label: string;
  player: Player;
  ucl?: boolean;
}) {
  const crest = ucl ? uclTeamCrest(player) : null;
  return (
    <div className="animate-screen mt-5">
      <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{label}</p>
      <div className="mt-2 flex items-center justify-center gap-2">
        {crest ? (
          <Crest src={crest} alt={player.club} size={22} />
        ) : (
          <Flag nation={player.nation} size={22} />
        )}
        <span className="font-display text-lg font-bold text-foreground">
          {player.name}
          {ucl && traitOf(player)?.emoji}
        </span>
        <Rating value={player.ovr} />
      </div>
    </div>
  );
}

/* ---- UCL draft UI helpers (local candidate info only; chemistry stays hidden) ---- */

function orderedConnections(
  candidate: UclHistoricalPlayer,
  drafted: UclHistoricalPlayer[],
): Array<{ clubId: string; connectedPlayerNames: string[] }> {
  const conns = candidateClubConnections(candidate, drafted);
  return [
    ...conns.filter((c) => c.connectedPlayerNames.length > 0),
    ...conns.filter((c) => c.connectedPlayerNames.length === 0),
  ];
}

function uclCandidateConnectionCount(player: Player, drafted: UclHistoricalPlayer[]): number {
  const hist = uclHistoricalOf(player);
  if (!hist) return 0;
  // New unique pairwise connections: count each drafted player at most once,
  // even when a pair shares several eligible clubs.
  const names = new Set<string>();
  for (const c of candidateClubConnections(hist, drafted)) {
    for (const n of c.connectedPlayerNames) names.add(n);
  }
  return names.size;
}

function UclConnectionBadge({
  player,
  drafted,
}: {
  player: Player;
  drafted: UclHistoricalPlayer[];
}) {
  const n = uclCandidateConnectionCount(player, drafted);
  if (n <= 0) return <span className="w-8 shrink-0" />;
  return <span className="shrink-0 text-[13px] text-gold">🔗</span>;
}

function UclCareerBlock({ player, drafted }: { player: Player; drafted: UclHistoricalPlayer[] }) {
  const hist = uclHistoricalOf(player);
  if (!hist) return null;
  const ordered = orderedConnections(hist, drafted).sort(
    (a, b) => b.connectedPlayerNames.length - a.connectedPlayerNames.length,
  );
  if (!ordered.length) return null;
  return (
    <div className="mt-4">
      <p className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground">Career clubs</p>
      <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto pr-1">
        {ordered.map((c) => {
          const club = UCL_CLUB_BY_ID[c.clubId];
          const connected = c.connectedPlayerNames.length > 0;
          return (
            <div
              key={c.clubId}
              className={`flex items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2 py-1.5 ${connected ? "" : "opacity-45"}`}
            >
              <Crest
                src={club?.crestAsset ?? ""}
                alt={club?.displayName ?? c.clubId}
                size={16}
                glow={connected}
              />
              <span className="min-w-0 flex-1 truncate text-[11px] text-foreground/85">
                {club?.displayName ?? c.clubId}
              </span>
              <span
                className={`shrink-0 text-[9px] uppercase tracking-[0.15em] ${connected ? "ucl-accent" : "text-muted-foreground"}`}
              >
                ×{c.connectedPlayerNames.length}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- match + end ---------------- */

function VersusMatchView({
  result,
  kickoffAt,
  myName,
  oppName,
  ucl = false,
  onDone,
}: {
  result: MatchResult;
  kickoffAt: number;
  myName: string;
  oppName: string;
  ucl?: boolean;
  onDone: () => void;
}) {
  // The whole broadcast is a pure function of the shared kickoff timestamp, so
  // a device that loads late catches up instantly and both see the same match.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 120);
    return () => clearInterval(t);
  }, []);

  const total = result.extraTime || result.shootout ? 120 : 90;
  const start = kickoffAt > 0 ? kickoffAt : now;
  const elapsed = Math.max(0, now - start);
  const clock = Math.min(total, Math.floor(elapsed / MS_PER_MINUTE));
  const fullTime = clock >= total;

  const shown = useMemo(
    () => result.events.filter((e) => e.minute <= clock).reverse(),
    [result, clock],
  );

  const doneRef = useRef(false);
  useEffect(() => {
    if (doneRef.current) return;
    if (elapsed >= total * MS_PER_MINUTE + FULL_TIME_HOLD_MS) {
      doneRef.current = true;
      onDone();
    }
  }, [elapsed, total, onDone]);

  const scoreUs = shown.length ? Math.max(...shown.map((e) => e.us), 0) : 0;
  const scoreThem = shown.length ? Math.max(...shown.map((e) => e.them), 0) : 0;

  return (
    <div>
      <Shell ucl={ucl}>
        <div className="glass-card animate-glow sticky top-4 z-20 rounded-xl px-5 py-4 text-center">
          <p className="text-[9px] uppercase tracking-[0.35em] text-muted-foreground">
            {fullTime ? "Full Time" : `${clock}'`}
          </p>
          <p className="text-gradient-gold mt-1 font-display text-4xl font-bold">
            {scoreUs} – {scoreThem}
          </p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-gold-soft/80">
            {myName} vs {oppName}
          </p>
        </div>

        <div className="mt-6 space-y-2">
          {shown.map((e, i) => (
            <div
              key={`${e.minute}-${shown.length - i}-${e.text}`}
              className="animate-event flex gap-3 rounded-lg border border-border/50 bg-background/40 px-3 py-3"
            >
              <span className="w-9 shrink-0 font-display text-xs text-gold">{e.minute}'</span>
              <span>{e.icon}</span>
              <span className="flex-1 text-[13px] leading-snug text-foreground/85">{e.text}</span>
            </div>
          ))}
        </div>

        {!fullTime && (
          <p className="mt-6 text-center text-[9px] uppercase tracking-[0.3em] text-muted-foreground">
            Live · both managers watching
          </p>
        )}
      </Shell>
    </div>
  );
}

interface RecordInput {
  roomId: string;
  generation: number;
  hostDevice: string;
  guestDevice: string | null;
  hostName: string;
  guestName: string;
  hostScore: number;
  guestScore: number;
  winner: "host" | "guest" | "draw";
  hostStar: Player | null;
  guestStar: Player | null;
}

function VersusEnd({
  room,
  onRefresh,
  result,
  mySquad,
  oppSquad,
  myName,
  oppName,
  ucl = false,
  rating,
  chem,
  record,
}: {
  room: Room;
  onRefresh: () => void;
  result: MatchResult;
  mySquad: Squad;
  oppSquad: Squad;
  myName: string;
  oppName: string;
  ucl?: boolean;
  rating: number;
  chem: number;
  record: RecordInput;
}) {
  // Saved once per room; the database routine ignores repeat submissions, so it
  // is safe for both devices to send it.
  const savedRef = useRef(false);
  const [recorded, setRecorded] = useState(false);
  const [rematchBusy, setRematchBusy] = useState(false);
  const [rematchError, setRematchError] = useState<string | null>(null);
  const rematchLock = useRef(false);
  const isHost = room.host_device === getDeviceId();
  const pending = Boolean(
    room.rematch_request_id &&
    room.rematch_requested_at &&
    Date.now() - new Date(room.rematch_requested_at).getTime() < 30000,
  );
  const act = async (action: "request" | "accept" | "decline") => {
    if (rematchLock.current) return;
    rematchLock.current = true;
    setRematchBusy(true);
    const response = await rematch(room, action);
    setRematchError(response.error ?? null);
    setRematchBusy(false);
    rematchLock.current = false;
    onRefresh();
  };
  useEffect(() => {
    let cancelled = false;
    const save = async () => {
      if (savedRef.current || !record.guestDevice || cancelled) return;
      savedRef.current = true;
      const response = await recordMatch({ ...record, guestDevice: record.guestDevice });
      if (!response.error) {
        if (!cancelled) {
          setRecorded(true);
          onRefresh();
        }
      } else savedRef.current = false;
    };
    void save();
    const retry = setInterval(() => void save(), 4000);
    return () => {
      cancelled = true;
      clearInterval(retry);
    };
  }, [record, onRefresh]);

  const copy = useMemo(() => versusCopy(result), [result]);
  const badges = useMemo(() => {
    const map: Record<string, string> = {};
    (Object.values(mySquad) as Player[]).forEach((p) => {
      const b = badgeFor(result.contributions[p.id], p.id === result.motm.id);
      if (b) map[p.id] = b;
    });
    return map;
  }, [mySquad, result]);
  const oppStrength = useMemo(
    () => (ucl ? uclStrengthOf(oppSquad) : strengthOf(oppSquad)),
    [ucl, oppSquad],
  );

  return (
    <Shell ucl={ucl}>
      <div className="animate-screen text-center">
        <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
          {result.won ? `${myName} wins` : `${oppName} wins`}
        </p>
        <h1 className="text-gradient-gold animate-screen mt-3 font-display text-4xl font-black leading-tight">
          {copy.title}
        </h1>
        <p className="mt-3 text-sm text-foreground/70">{copy.sub}</p>
      </div>

      <div className="glass-card animate-screen mt-8 rounded-xl p-5 text-center">
        <div className="flex items-center justify-center gap-4">
          <span className="min-w-0 flex-1 truncate text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            {myName}
          </span>
          <span className="font-display text-4xl font-bold">
            {result.us} – {result.them}
          </span>
          <span className="min-w-0 flex-1 truncate text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            {oppName}
          </span>
        </div>
        {result.usXg !== undefined && result.themXg !== undefined && (
          <p className="mt-3 text-sm font-semibold tabular-nums tracking-wide text-gold">
            xG {result.usXg.toFixed(2)} – {result.themXg.toFixed(2)}
          </p>
        )}
        {result.shootout && (
          <p className="mt-3 text-[11px] uppercase tracking-[0.3em] text-gold">
            Penalties {result.shootout.us} – {result.shootout.them}
          </p>
        )}
        {result.extraTime && !result.shootout && (
          <p className="mt-3 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            After extra time
          </p>
        )}
      </div>

      <Section title="Match Stats">
        {(() => {
          const s = matchStats(result);
          const rows: [string, (t: TeamStats) => string | number][] = [
            ["Score", (t) => t.goals],
            ["Shots", (t) => t.shots],
            ["xG", (t) => t.xg.toFixed(2)],
            ["Saves", (t) => t.saves],
            ["Yellow cards", (t) => t.yellow],
            ["Red cards", (t) => t.red],
          ];
          return (
            <div className="space-y-1 rounded-md border border-gold/30 px-3 py-2 text-sm tabular-nums">
              {rows.map(([label, f]) => (
                <div key={label} className="flex items-center">
                  <span className="w-12 font-display text-gold">{f(s.us)}</span>
                  <span className="flex-1 text-center text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    {label}
                  </span>
                  <span className="w-12 text-right font-display text-gold">{f(s.them)}</span>
                </div>
              ))}
            </div>
          );
        })()}
        {(() => {
          const lines = commentary(result, {
            usRating: rating,
            themRating: oppStrength.rating,
            messiOnUs: Object.values(mySquad).some((p) => p?.name.includes("Messi")),
            usPlayers: Object.values(mySquad).flatMap((p) => (p ? [{ id: p.id, name: p.name }] : [])),
            seed: room.id,
            generation: room.generation ?? 0,
          });
          return lines.length ? (
            <div className="mt-3 space-y-1">
              {lines.map((l) => (
                <p key={l} className="text-[12px] italic text-foreground/75">
                  🎙️ {l}
                </p>
              ))}
            </div>
          ) : null;
        })()}
      </Section>

      <Section title="Man of the Match">
        <div className="flex items-center gap-3 rounded-md border border-gold/40 px-3 py-3">
          {(() => {
            const crest = ucl ? uclTeamCrest(result.motm) : null;
            return crest ? (
              <Crest src={crest} alt={result.motm.club} />
            ) : (
              <Flag nation={result.motm.nation} />
            );
          })()}
          <span className="min-w-0 flex-1 truncate text-sm">
            {result.motm.name}
            <span className="block text-[10px] text-muted-foreground">
              {badgeFor(result.contributions[result.motm.id], true)}
            </span>
          </span>
          <Rating value={result.motm.ovr} />
        </div>
      </Section>

      <Section title="Goalscorers">
        <div className="grid gap-4 sm:grid-cols-2">
          <ScorerList title={myName} lines={result.ourScorers} />
          <ScorerList title={oppName} lines={result.oppScorers} />
        </div>
      </Section>

      <Section title="Match Timeline">
        <div className="space-y-1.5">
          {timelineItems(result).map((e, i) => (
            <div
              key={i}
              className={
                e.tone === "goal" || e.tone === "penalty"
                  ? "flex gap-3 rounded-md border border-gold/50 bg-gold/10 px-2 py-1.5 text-[13px] font-semibold text-foreground"
                  : e.tone === "red"
                    ? "flex gap-3 rounded-md border border-destructive/60 px-2 py-1.5 text-[12px] text-foreground"
                    : e.tone === "phase"
                      ? "flex gap-3 border-y border-border/60 py-1.5 text-[11px] uppercase tracking-[0.2em] text-gold"
                      : "flex gap-3 px-2 text-[12px] text-foreground/75"
              }
            >
              <span className="w-8 shrink-0 font-display text-gold">{e.minute}'</span>
              <span>{e.icon}</span>
              <span className="flex-1 leading-snug">{e.text}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Your XI">
        <Pitch squad={mySquad} badges={badges} ucl={ucl} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Stat label="Team Rating" value={rating} />
          <Stat label="Chemistry" value={chem} />
        </div>
      </Section>

      <Section title={`${oppName}'s XI`}>
        <Pitch squad={oppSquad} ucl={ucl} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Stat label="Team Rating" value={oppStrength.rating} />
          <Stat label="Chemistry" value={oppStrength.chem} />
        </div>
      </Section>

      <div className="mt-10 space-y-3">
        <ShareResult
          result={result}
          squad={mySquad}
          rating={rating}
          chem={chem}
          headline={copy.title}
          versus={{ you: myName, opponent: oppName }}
          ucl={ucl}
        />
        {isHost && (
          <Button
            disabled={
              rematchBusy ||
              pending ||
              room.rematch_requests >= 3 ||
              (!recorded && room.status !== "completed")
            }
            onClick={() => void act("request")}
            className="btn-gold h-auto w-full py-4 uppercase"
          >
            {pending
              ? "Waiting for opponent…"
              : room.rematch_requests >= 3
                ? "Rematch limit reached"
                : "Rematch"}
          </Button>
        )}
        {!isHost && pending && (
          <div className="space-y-3">
            <p className="text-sm text-gold">Accept Rematch?</p>
            <Button
              disabled={rematchBusy}
              onClick={() => void act("accept")}
              className="btn-gold w-full"
            >
              Accept Rematch
            </Button>
            <Button
              disabled={rematchBusy}
              variant="ghost"
              onClick={() => void act("decline")}
              className="btn-ghost-gold w-full"
            >
              Not Yet
            </Button>
          </div>
        )}
        {rematchError && <p className="text-sm text-destructive">{rematchError}</p>}
        <Link
          to="/rivals"
          onClick={async (event) => {
            event.preventDefault();
            await rematch(room, "leave");
            window.location.assign("/rivals");
          }}
          className="btn-ghost-gold block rounded-md py-3 text-center text-[11px] font-medium uppercase"
        >
          Hall of Rivals
        </Link>
        <Link
          to="/"
          onClick={async (event) => {
            event.preventDefault();
            await rematch(room, "leave");
            window.location.assign("/");
          }}
          className="btn-ghost-gold block rounded-md py-3 text-center text-[11px] font-medium uppercase"
        >
          Home
        </Link>
      </div>
    </Shell>
  );
}
