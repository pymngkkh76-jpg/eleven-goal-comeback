import { useEffect, useMemo, useState } from "react";
import { legendCutoffs, legendFill, legendTier } from "@/lib/draftAnalytics";

export function LegendMeter({ rating, chem }: { rating: number; chem: number }) {
  const score = rating + chem;
  const cuts = useMemo(() => legendCutoffs(), []);
  const tier = useMemo(() => legendTier(score, cuts), [score, cuts]);
  const target = useMemo(() => legendFill(score, cuts), [score, cuts]);
  const [fill, setFill] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const a = window.setTimeout(() => setFill(target), 220);
    const b = window.setTimeout(() => setRevealed(true), 1150);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [target]);

  return (
    <section className="glass-card mt-6 rounded-lg px-4 py-5" aria-label="Legend meter">
      <p className="text-center text-[10px] uppercase tracking-[0.35em] text-muted-foreground">Legend Meter</p>

      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full border border-border/60 bg-secondary/50">
        <div
          className="h-full rounded-full transition-[width] duration-[1400ms] ease-out"
          style={{
            width: `${fill * 100}%`,
            background: `linear-gradient(90deg, color-mix(in oklab, ${tier.color} 45%, transparent), ${tier.color})`,
            boxShadow: `0 0 18px -2px ${tier.color}`,
          }}
        />
      </div>

      <div
        className={`mt-5 text-center transition-all duration-700 ${revealed ? "opacity-100 blur-0" : "translate-y-1 opacity-0 blur-[2px]"}`}
      >
        <p
          className="animate-legend-glow font-display text-xl font-bold uppercase tracking-[0.12em]"
          style={{ color: tier.color }}
        >
          {tier.emoji} {tier.label}
        </p>
        <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">{tier.blurb}</p>
      </div>
    </section>
  );
}
