import { flagCode } from "@/game/data";

export function Flag({ nation, size = 22 }: { nation: string; size?: number }) {
  return (
    <img
      src={`https://flagcdn.com/${flagCode(nation)}.svg`}
      alt={nation}
      loading="lazy"
      width={size}
      height={Math.round(size * 0.7)}
      className="shrink-0 rounded-[2px] object-cover ring-1 ring-border"
      style={{ width: size, height: Math.round(size * 0.7) }}
    />
  );
}