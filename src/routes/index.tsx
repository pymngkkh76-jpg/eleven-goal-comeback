import { createFileRoute, Link } from "@tanstack/react-router";
import stadium from "@/assets/stadium-night.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Comeback — Overturn the Impossible" },
      {
        name: "description",
        content:
          "Five goals down after the first leg. Draft one player from eleven iconic teams and chase football's greatest comeback.",
      },
      { property: "og:title", content: "The Comeback — Overturn the Impossible" },
      {
        property: "og:description",
        content: "Five goals down after the first leg. Draft one player from eleven iconic teams and chase football's greatest comeback.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <img
        src={stadium}
        alt="Floodlit football stadium at night"
        width={1920}
        height={1088}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0" style={{ background: "var(--gradient-night)" }} />
      <div className="animate-flood pointer-events-none absolute -top-40 left-1/2 h-[70vh] w-[120vw] -translate-x-1/2 bg-[radial-gradient(closest-side,oklch(0.9_0.09_88/22%),transparent)]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-20 text-center">
        <p className="animate-rise text-[11px] uppercase tracking-[0.5em] text-gold-soft/70">
          Second Leg · Trailing 0–5
        </p>
        <div className="w-full max-w-xl">
          <h1
            className="animate-rise text-gradient-gold mt-7 font-display text-[3.1rem] font-black leading-[0.98] tracking-[0.05em] sm:text-8xl sm:tracking-[0.09em]"
            style={{ animationDelay: "80ms" }}
          >
            THE
            <br />
            COMEBACK
          </h1>
          <p
            className="animate-rise mt-3 pr-1 text-right font-body text-[11px] font-light tracking-[0.14em] text-gold-soft/45"
            style={{ animationDelay: "200ms" }}
          >
            Designed by Loke
          </p>
        </div>
        <p
          className="animate-rise mt-7 max-w-md text-balance text-sm leading-relaxed text-foreground/75 sm:text-base"
          style={{ animationDelay: "160ms" }}
        >
          Every legend began with an impossible night.
        </p>

        <div className="animate-rise mt-12 flex w-full flex-col items-center gap-4" style={{ animationDelay: "240ms" }}>
          <Link
            to="/play"
            className="btn-gold animate-glow w-full max-w-sm rounded-md px-10 py-4 font-display text-sm font-bold uppercase"
          >
            Make History
          </Link>
          <Link
            to="/versus"
            className="btn-gold w-full max-w-sm rounded-md px-10 py-4 font-display text-sm font-bold uppercase"
          >
            Play vs Enemy
          </Link>
          <Link
            to="/how-to-play"
            className="btn-ghost-gold rounded-md px-8 py-3 text-[11px] font-medium uppercase"
          >
            How To Play
          </Link>
          <Link
            to="/history"
            className="btn-ghost-gold rounded-md px-8 py-3 text-[11px] font-medium uppercase"
          >
            Football History
          </Link>
        </div>

        <p className="absolute bottom-6 text-[10px] uppercase tracking-[0.35em] text-muted-foreground/60">
          Version 1.0
        </p>
      </div>
    </main>
  );
}