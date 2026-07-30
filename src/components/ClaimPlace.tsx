import { useState } from "react";
import { claimPlace, validateUsername } from "@/lib/history";

const HEADLINES = [
  "WRITE YOUR NAME INTO HISTORY",
  "YOUR COMEBACK WILL BE REMEMBERED",
  "A NEW CHAPTER OF FOOTBALL HISTORY",
];

export function ClaimPlace({
  motmName,
  motmNation,
  onClaimed,
}: {
  motmName: string;
  motmNation: string;
  onClaimed: () => void;
}) {
  const [headline] = useState(() => HEADLINES[Math.floor(Math.random() * HEADLINES.length)]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    const invalid = validateUsername(name);
    if (invalid) return setError(invalid);
    setBusy(true);
    setError(null);
    const res = await claimPlace({ username: name, motmName, motmNation });
    setBusy(false);
    if (res.ok) onClaimed();
    else setError(res.message);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="glass-card animate-screen mt-10 rounded-xl border-gold/40 p-6 text-center"
    >
      <h2 className="text-gradient-gold font-display text-2xl font-black leading-tight">{headline}</h2>
      <p className="mt-3 text-xs leading-relaxed text-foreground/70">
        Few have completed this challenge. Claim your place among them.
      </p>

      <input
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError(null);
        }}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        maxLength={16}
        autoComplete="off"
        spellCheck={false}
        aria-label="Username"
        placeholder="YOUR NAME"
        className="mt-6 w-full rounded-md border border-gold/40 bg-background/60 px-4 py-3 text-center font-display text-sm uppercase tracking-[0.2em] text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-gold"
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
        {busy ? "Claiming…" : "Claim Your Place"}
      </button>
      <p className="mt-3 text-[9px] uppercase tracking-[0.3em] text-muted-foreground/70">
        Once submitted it cannot be changed
      </p>
    </div>
  );
}