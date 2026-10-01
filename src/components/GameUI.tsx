import stadium from "@/assets/stadium-night.jpg";
import type { Contribution } from "@/game/engine";

export function Shell({
  children,
  ucl = false,
}: {
  children: React.ReactNode;
  ucl?: boolean;
}) {
  return (
    <main className="relative min-h-screen">
      <img
        src={stadium}
        alt=""
        loading="lazy"
        width={1920}
        height={1088}
        className={`fixed inset-0 h-full w-full object-cover ${ucl ? "opacity-15" : "opacity-25"}`}
      />
      <div className="fixed inset-0" style={{ background: ucl ? "var(--gradient-ucl)" : "var(--gradient-night)" }} />
      <div className="relative z-10 mx-auto max-w-md px-5 py-10">{children}</div>
    </main>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
      style={{ background: "oklch(0.86 0.16 92)", color: "#000" }}
    >
      {value}
    </span>
  );
}

export function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-card rounded-lg px-4 py-3 text-center">
      <p className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground">{label}</p>
      <p className="text-gradient-gold font-display text-3xl font-bold">{value}</p>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-[10px] uppercase tracking-[0.35em] text-gold-soft/70">{title}</h2>
      {children}
    </section>
  );
}

export function ScorerList({
  title,
  lines,
}: {
  title: string;
  lines: { name: string; minutes: number[] }[];
}) {
  return (
    <div>
      <p className="mb-2 text-[9px] uppercase tracking-[0.3em] text-muted-foreground">{title}</p>
      {lines.length === 0 ? (
        <p className="text-[12px] text-foreground/50">No goals</p>
      ) : (
        <div className="space-y-1.5">
          {lines.map((l) => (
            <div key={l.name} className="flex gap-2 text-[13px] text-foreground/85">
              <span>⚽</span>
              <span className="min-w-0 flex-1 truncate">{l.name}</span>
              <span className="font-display text-gold">
                {l.minutes.map((m) => `${m}'`).join(" ")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function badgeFor(c: Contribution | undefined, isMotm: boolean) {
  if (!c) return isMotm ? "⭐" : "";
  let out = "⚽".repeat(Math.min(c.goals, 4));
  out += "👟".repeat(Math.min(c.assists, 3));
  if (c.red && c.yellow > 0) out += "🟨🟥";
  else if (c.red) out += "🟥";
  else if (c.yellow > 0) out += "🟨";
  if (c.saves >= 3) out += "🧤";
  if (isMotm) out += "⭐";
  return out;
}