import { createFileRoute, Link } from "@tanstack/react-router";
import stadium from "@/assets/stadium-night.jpg";

export const Route = createFileRoute("/how-to-play")({
  head: () => ({
    meta: [
      { title: "How To Play — The Comeback" },
      {
        name: "description",
        content: "Eleven rounds, 32 iconic teams, one 4-3-3. Learn the rules of The Comeback.",
      },
      { property: "og:title", content: "How To Play — The Comeback" },
      { property: "og:description", content: "Eleven rounds, 32 iconic teams, one impossible comeback." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Rules,
});

const RULES = [
  "11 rounds. 32 iconic teams. Pick one player from each squad.",
  "Build a balanced 4-3-3 Holding: LW ST RW · LCM CDM RCM · LB LCB RCB RB · GK.",
  "Players only fit their natural positions — one or two each, never out of position.",
  "Every choice is final.",
  "Chemistry comes from players sharing the same national team.",
  "Overturn the 5-0 deficit.",
  "Level after 90 minutes goes to Extra Time, then penalties.",
];

function Rules() {
  return (
    <main className="relative min-h-screen">
      <img src={stadium} alt="" loading="lazy" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover opacity-40" />
      <div className="absolute inset-0" style={{ background: "var(--gradient-night)" }} />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16">
        <h1 className="text-gradient-gold font-display text-3xl font-bold tracking-tight">The Rules</h1>
        <div className="glass-card animate-rise mt-6 rounded-xl p-6">
          <ul className="space-y-4">
            {RULES.map((r, i) => (
              <li key={r} className="flex gap-4 text-sm leading-relaxed text-foreground/85">
                <span className="font-display text-xs text-gold">{String(i + 1).padStart(2, "0")}</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
        <Link
          to="/play"
          className="btn-gold mt-8 rounded-md px-8 py-4 text-center font-display text-sm font-bold uppercase"
        >
          Start Draft
        </Link>
        <Link to="/" className="mt-4 text-center text-[11px] uppercase tracking-[0.3em] text-muted-foreground hover:text-gold">
          Home
        </Link>
      </div>
    </main>
  );
}