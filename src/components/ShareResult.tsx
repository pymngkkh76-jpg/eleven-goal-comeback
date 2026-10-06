import { useCallback, useState } from "react";
import { renderShareCard } from "@/lib/shareCard";
import type { MatchResult, Squad } from "@/game/engine";

const SHARE_TITLE = "⚽ THE COMEBACK — CAN YOU BEAT MY XI?";
const SHARE_TEXT = "I just built my XI. Think you can do better?";
const SHARE_URL = "https://eleven-goal-comeback.lovable.app/";

export function ShareResult({
  result,
  squad,
  rating,
  chem,
  headline,
  versus,
  ucl = false,
}: {
  result: MatchResult;
  squad: Squad;
  rating: number;
  chem: number;
  headline: string;
  versus?: { you: string; opponent: string };
  ucl?: boolean;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const b = await renderShareCard({ result, squad, rating, chem, headline, versus, ucl });
      setBlob(b);
      setUrl(URL.createObjectURL(b));
    } catch {
      setError("Could not create the share card. Please try again.");
    } finally {
      setBusy(false);
    }
  }, [result, squad, rating, chem, headline, versus, ucl]);

  const close = () => {
    if (url) URL.revokeObjectURL(url);
    setUrl(null);
    setBlob(null);
  };

  const save = () => {
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = "the-comeback.png";
    a.click();
  };

  const share = async () => {
    if (!blob) return;
    const file = new File([blob], "the-comeback.png", { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: SHARE_TITLE,
          text: SHARE_TEXT,
          url: SHARE_URL,
        });
      } catch {
        /* dismissed */
      }
    } else {
      save();
    }
  };

  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          void generate();
        }}
        disabled={busy}
        className="btn-gold w-full rounded-md py-4 font-display text-sm font-bold uppercase"
      >
        {busy ? "Creating…" : "📤 Share Result"}
      </button>
      {error && <p className="text-center text-[11px] text-destructive">{error}</p>}

      {url && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            close();
          }}
          className="animate-fade-fast fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card animate-pop flex max-h-[92vh] w-full max-w-sm flex-col gap-3 overflow-y-auto rounded-xl p-4"
          >
            <img
              src={url}
              alt="The Comeback match result share card"
              className="w-full rounded-lg border border-border"
            />
            <button
              onClick={share}
              className="btn-gold rounded-md py-3 font-display text-xs font-bold uppercase"
            >
              Share…
            </button>
            <button
              onClick={save}
              className="btn-ghost-gold rounded-md py-3 text-[11px] font-medium uppercase"
            >
              Save Image
            </button>
            <button
              onClick={close}
              className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
