import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import stadium from "@/assets/stadium-night.jpg";
import { Flag } from "@/components/Flag";
import {
  RANKED_MIN_GAMES,
  fetchFriends,
  fetchMyPlayer,
  fetchRankings,
  type RivalFriend,
  type RivalPlayer,
} from "@/lib/rivals";

export const Route = createFileRoute("/rivals")({
  head: () => ({
    meta: [
      { title: "Hall of Rivals — The Comeback" },
      {
        name: "description",
        content:
          "The head-to-head leaderboard: wins, streaks and favourite players from every friend draft played.",
      },
      { property: "og:title", content: "Hall of Rivals — The Comeback" },
      {
        property: "og:description",
        content: "Wins, streaks and rivalries from every head-to-head draft.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Rivals,
});

type Tab = "rankings" | "friends" | "record";

const TABS: { id: Tab; label: string }[] = [
  { id: "rankings", label: "🏆 Rankings" },
  { id: "friends", label: "⚔️ Friends" },
  { id: "record", label: "👤 My Record" },
];

function Rivals() {
  const [tab, setTab] = useState<Tab>("rankings");
  const [me, setMe] = useState<RivalPlayer | null>(null);
  const [ranked, setRanked] = useState<RivalPlayer[] | null>(null);
  const [friends, setFriends] = useState<RivalFriend[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [mine, board] = await Promise.all([fetchMyPlayer(), fetchRankings()]);
        if (!alive) return;
        setMe(mine);
        setRanked(board);
        if (mine) {
          const fr = await fetchFriends(mine);
          if (alive) setFriends(fr);
        } else if (alive) {
          setFriends([]);
        }
      } catch {
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="relative min-h-screen">
      <img
        src={stadium}
        alt=""
        loading="lazy"
        width={1920}
        height={1088}
        className="fixed inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="fixed inset-0" style={{ background: "var(--gradient-night)" }} />

      <div className="relative z-10 mx-auto max-w-md px-5 py-12">
        <div className="animate-screen text-center">
          <p className="text-[10px] uppercase tracking-[0.45em] text-gold-soft/70">Friend Mode</p>
          <h1 className="text-gradient-gold mt-3 font-display text-4xl font-black leading-tight">
            HALL OF RIVALS
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-foreground/60">
            Every head-to-head draft counts. {RANKED_MIN_GAMES} games to enter the rankings.
          </p>
        </div>

        <div className="glass-card mt-8 grid grid-cols-3 gap-1 rounded-lg p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-md py-2.5 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors sm:text-[10px] ${
                tab === t.id ? "btn-gold" : "text-muted-foreground hover:text-gold"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {failed && (
          <p className="mt-8 text-center text-[11px] text-muted-foreground">
            The rival records are unavailable right now.
          </p>
        )}

        {!failed && tab === "rankings" && <Rankings ranked={ranked} me={me} />}
        {!failed && tab === "friends" && <Friends friends={friends} />}
        {!failed && tab === "record" && <MyRecord me={me} friends={friends} />}

        <div className="mt-10 space-y-3">
          <Link
            to="/versus"
            className="btn-gold block rounded-md py-4 text-center font-display text-sm font-bold uppercase"
          >
            Play vs Enemy
          </Link>
          <Link
            to="/"
            className="btn-ghost-gold block rounded-md py-3 text-center text-[11px] font-medium uppercase"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}

const MEDALS = [
  { label: "First place", from: "#F7DFA0", to: "#C99A34" },
  { label: "Second place", from: "#EDEFF3", to: "#9AA3AE" },
  { label: "Third place", from: "#EBC49A", to: "#A0672F" },
];

function Medal({ rank, size = 16 }: { rank: number; size?: number }) {
  const m = MEDALS[rank];
  return (
    <span
      role="img"
      aria-label={m.label}
      title={m.label}
      className="mx-auto block rounded-full ring-1 ring-inset ring-background/50"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(150deg, ${m.from}, ${m.to})`,
      }}
    />
  );
}

function Loading({ text }: { text: string }) {
  return (
    <p className="mt-8 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
      {text}
    </p>
  );
}

function Rankings({ ranked, me }: { ranked: RivalPlayer[] | null; me: RivalPlayer | null }) {
  if (ranked === null) return <Loading text="Reading the records…" />;
  if (ranked.length === 0)
    return (
      <p className="mt-8 text-center text-[11px] leading-relaxed text-muted-foreground">
        No one has played {RANKED_MIN_GAMES} friend matches yet. The board is yours to claim.
      </p>
    );

  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3);
  const inBoard = me ? ranked.some((r) => r.id === me.id) : false;
  const order = [1, 0, 2];

  return (
    <div className="mt-8">
      <div className="grid grid-cols-3 items-end gap-2">
        {order.map((idx) => {
          const p = podium[idx];
          if (!p) return <div key={idx} />;
          const height = idx === 0 ? "py-6" : "py-4";
          return (
            <div
              key={p.id}
              className={`glass-card animate-event rounded-xl px-2 text-center ${height}`}
              style={{ animationDelay: `${idx * 70}ms` }}
            >
              <Medal rank={idx} size={idx === 0 ? 22 : 18} />
              <p className="mt-2 truncate font-display text-[11px] font-bold text-foreground">
                {p.permanent_name}
              </p>
              <p className="text-gradient-gold font-display text-2xl font-black">{p.wins}</p>
              <p className="text-[8px] uppercase tracking-[0.2em] text-muted-foreground">wins</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 space-y-2">
        <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_2.5rem_2.5rem_3rem] items-end gap-1.5 px-3 pb-1 text-[7px] uppercase tracking-[0.08em] text-muted-foreground/80 sm:gap-2 sm:text-[9px]">
          <span className="text-center">#</span>
          <span className="min-w-0">Rival</span>
          <span className="text-center">W</span>
          <span className="text-center">GP</span>
          <span className="text-center">Streak</span>
        </div>
        {rest.map((p, i) => (
          <Row key={p.id} rank={i + 4} p={p} isMe={me?.id === p.id} delay={i * 40} />
        ))}
        {me && !inBoard && (
          <div className="pt-3">
            <p className="mb-1.5 px-3 text-[8px] uppercase tracking-[0.2em] text-muted-foreground">
              You ·{" "}
              {RANKED_MIN_GAMES - me.games > 0
                ? `${RANKED_MIN_GAMES - me.games} games to rank`
                : "unranked"}
            </p>
            <Row rank={null} p={me} isMe delay={0} />
          </div>
        )}
      </div>
    </div>
  );
}

function Row({
  rank,
  p,
  isMe,
  delay,
}: {
  rank: number | null;
  p: RivalPlayer;
  isMe: boolean;
  delay: number;
}) {
  return (
    <div
      style={{ animationDelay: `${Math.min(delay, 800)}ms` }}
      className={`animate-event grid grid-cols-[1.5rem_minmax(0,1fr)_2.5rem_2.5rem_3rem] items-center gap-1.5 rounded-lg border px-3 py-3 sm:gap-2 ${
        isMe ? "border-gold/60 bg-gold/5" : "border-border/60 bg-background/40"
      }`}
    >
      <span className="text-center font-display text-[12px] font-bold text-muted-foreground">
        {rank ?? "—"}
      </span>
      <span className="min-w-0 truncate font-display text-xs font-bold text-foreground sm:text-sm">
        {p.permanent_name}
      </span>
      <span className="text-center font-display text-sm font-bold text-gold">{p.wins}</span>
      <span className="text-center text-[11px] text-muted-foreground">{p.games}</span>
      <span className="text-center text-[11px] text-muted-foreground">
        {p.current_streak > 0 ? `🔥${p.current_streak}` : "—"}
      </span>
    </div>
  );
}

function Friends({ friends }: { friends: RivalFriend[] | null }) {
  if (friends === null) return <Loading text="Finding your rivals…" />;
  if (friends.length === 0)
    return (
      <p className="mt-8 text-center text-[11px] leading-relaxed text-muted-foreground">
        You haven't faced anyone yet. Create a room and send the code to a friend.
      </p>
    );

  return (
    <div className="mt-8 space-y-2">
      {friends.map((f, i) => (
        <div
          key={f.player.id}
          style={{ animationDelay: `${Math.min(i * 45, 800)}ms` }}
          className="animate-event rounded-lg border border-border/60 bg-background/40 px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <span className="min-w-0 flex-1 truncate font-display text-sm font-bold text-foreground">
              {f.player.permanent_name}
            </span>
            <span className="font-display text-sm font-bold text-gold">
              {f.won}–{f.played - f.won - f.lost}–{f.lost}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <span>{f.played} played</span>
            <span>·</span>
            <span
              className={
                f.lastResult === "won"
                  ? "text-gold"
                  : f.lastResult === "lost"
                    ? "text-destructive"
                    : ""
              }
            >
              Last: {f.lastResult} {f.lastScore}
            </span>
          </div>
        </div>
      ))}
      <p className="pt-2 text-center text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
        Won – Drew – Lost
      </p>
    </div>
  );
}

function MyRecord({ me, friends }: { me: RivalPlayer | null; friends: RivalFriend[] | null }) {
  const most = useMemo(() => (friends && friends.length ? friends[0] : null), [friends]);

  if (!me)
    return (
      <p className="mt-8 text-center text-[11px] leading-relaxed text-muted-foreground">
        Play your first friend match to open your record.
      </p>
    );

  const winPct = me.games > 0 ? Math.round((me.wins / me.games) * 100) : 0;

  return (
    <div className="mt-8">
      <div className="glass-card rounded-xl p-5 text-center">
        <p className="text-[9px] uppercase tracking-[0.35em] text-muted-foreground">
          Permanent name
        </p>
        <p className="text-gradient-gold mt-1 font-display text-2xl font-black">
          {me.permanent_name}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Cell label="Games" value={String(me.games)} />
        <Cell label="Win %" value={`${winPct}%`} />
        <Cell label="Wins" value={String(me.wins)} />
        <Cell label="Losses" value={String(me.losses)} />
        <Cell label="Current streak" value={String(me.current_streak)} />
        <Cell label="Best streak" value={String(me.best_streak)} />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-3 rounded-lg border border-gold/40 px-4 py-3">
          <span className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
            Fav Player
          </span>
          <span className="ml-auto flex min-w-0 items-center gap-2 text-[12px] text-foreground">
            {me.fav_player_nation && <Flag nation={me.fav_player_nation} size={16} />}
            <span className="min-w-0 truncate">{me.fav_player_name ?? "—"}</span>
          </span>
        </div>
        <div className="flex items-center gap-3 rounded-lg border border-border/60 px-4 py-3">
          <span className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
            Most-played rival
          </span>
          <span className="ml-auto min-w-0 truncate text-[12px] text-foreground">
            {most ? `${most.player.permanent_name} · ${most.played}` : "—"}
          </span>
        </div>
      </div>

      {me.draws > 0 && (
        <p className="mt-3 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {me.draws} drawn
        </p>
      )}
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-card rounded-lg px-4 py-3 text-center">
      <p className="text-[9px] uppercase tracking-[0.28em] text-muted-foreground">{label}</p>
      <p className="text-gradient-gold font-display text-2xl font-bold">{value}</p>
    </div>
  );
}
