import { useEffect, useRef, useState } from "react";
import { fetchLegendByDevice, getDeviceId, recordComeback, validateLegendName } from "@/lib/legends";

type Phase = "loading" | "lookup-error" | "form" | "welcome" | "done";

export function LegendClaim({ motmName, motmNation }: { motmName: string; motmNation: string }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [legend, setLegend] = useState<{ name: string; comebacks: number } | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // Make sure the device identity exists before anything else.
    getDeviceId();
    (async () => {
      let existing: Awaited<ReturnType<typeof fetchLegendByDevice>>;
      try {
        existing = await fetchLegendByDevice();
      } catch {
        setError("Could not check the record books. Try again.");
        setPhase("lookup-error");
        return;
      }
      if (!existing) {
        setPhase("form");
        return;
      }
      const res = await recordComeback({ motmName, motmNation });
      if (res.ok) {
        setLegend({ name: res.legendName || existing.name, comebacks: res.comebacks });
      } else {
        setLegend(existing);
      }
      setPhase("welcome");
    })();
  }, [motmName, motmNation]);

  const submit = async () => {
    if (busy) return;
    const invalid = validateLegendName(name);
    if (invalid) return setError(invalid);
    setBusy(true);
    setError(null);
    const res = await recordComeback({ legendName: name, motmName, motmNation });
    setBusy(false);
    if (res.ok) {
      setLegend({ name: res.legendName, comebacks: res.comebacks });
      setPhase("welcome");
    } else {
      setError(res.message);
    }
  };

  if (phase === "loading" || phase === "done") return null;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="glass-card animate-screen mt-10 rounded-xl border-gold/40 p-6 text-center"
    >
      {phase === "lookup-error" ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : phase === "form" ? (
        <>
          <p className="text-2xl">🏆</p>
          <h2 className="text-gradient-gold mt-2 font-display text-2xl font-black leading-tight">
            YOU'VE MADE HISTORY!
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-foreground/70">
            Your comeback has earned you a place in the Hall of Legends. Choose the name football history
            will remember you by.
          </p>

          <label
            htmlFor="legend-name"
            className="mt-6 block text-[10px] uppercase tracking-[0.3em] text-gold-soft/80"
          >
            Legend Name
          </label>
          <input
            id="legend-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            maxLength={16}
            autoComplete="off"
            spellCheck={false}
            className="mt-2 w-full rounded-md border border-gold/40 bg-background/60 px-4 py-3 text-center font-display text-sm uppercase tracking-[0.2em] text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-gold"
          />
          <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            3–16 characters · letters, numbers, underscores
          </p>
          {error && <p className="mt-2 text-[11px] text-destructive">{error}</p>}

          <button
            onClick={submit}
            disabled={busy}
            className="btn-gold mt-5 w-full rounded-md py-4 font-display text-sm font-bold uppercase disabled:opacity-60"
          >
            {busy ? "Saving…" : "Save"}
          </button>
        </>
      ) : (
        <>
          <p className="text-2xl">🏆</p>
          <h2 className="text-gradient-gold mt-2 font-display text-2xl font-black leading-tight">
            WELCOME BACK, {legend?.name.toUpperCase()}!
          </h2>
          <p className="mt-3 font-display text-sm uppercase tracking-[0.2em] text-gold">
            Comeback #{legend?.comebacks} Complete
          </p>
          <p className="mt-2 text-xs text-foreground/70">Your Hall of Legends entry has been updated.</p>
          <button
            onClick={() => setPhase("done")}
            className="btn-gold mt-5 w-full rounded-md py-4 font-display text-sm font-bold uppercase"
          >
            Continue
          </button>
        </>
      )}
    </div>
  );
}