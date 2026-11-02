import type { Player } from "../data";
import type { Squad } from "../engine";
import { UCL_PLAYERS } from "./data";

export type TraitKind = "Finisher" | "Passer" | "Defender" | "Keeper";
export interface UclTrait {
  kind: TraitKind;
  emoji: string;
  strength: number;
}
const trait = (kind: TraitKind, emoji: string, strength: number): UclTrait => ({
  kind,
  emoji,
  strength,
});
export const UCL_TRAITS: Record<string, UclTrait> = {
  cristiano_ronaldo: trait("Finisher", "🎯", 25),
  lionel_messi: trait("Finisher", "🎯", 25),
  erling_haaland: trait("Finisher", "🎯", 20),
  kylian_mbappe: trait("Finisher", "🎯", 20),
  thierry_henry: trait("Finisher", "🎯", 15),
  kevin_de_bruyne: trait("Passer", "🪄", 20),
  toni_kroos: trait("Passer", "🪄", 20),
  cesc_fabregas: trait("Passer", "🪄", 20),
  andrea_pirlo: trait("Passer", "🪄", 15),
  paul_scholes: trait("Passer", "🪄", 15),
  virgil_van_dijk: trait("Defender", "🛡️", 20),
  sergio_ramos: trait("Defender", "🛡️", 20),
  paolo_maldini: trait("Defender", "🛡️", 20),
  rio_ferdinand: trait("Defender", "🛡️", 15),
  gerard_pique: trait("Defender", "🛡️", 15),
  manuel_neuer: trait("Keeper", "🧤", 20),
  gianluigi_buffon: trait("Keeper", "🧤", 20),
  petr_cech: trait("Keeper", "🧤", 15),
};
const profileByCard = new Map(UCL_PLAYERS.map((p) => [p.historicalPlayerId, p.careerProfileId]));
export function traitOf(player: Player): UclTrait | undefined {
  const profile = profileByCard.get(player.id);
  return profile ? UCL_TRAITS[profile] : undefined;
}
export function stackedTrait(
  squad: Squad,
  kind: "Passer" | "Defender",
  available?: Set<string>,
): number {
  const seen = new Set<string>();
  return (Object.values(squad) as Player[])
    .filter((p) => {
      const profile = profileByCard.get(p.id);
      if (!profile || seen.has(profile) || (available && !available.has(p.id))) return false;
      seen.add(profile);
      return traitOf(p)?.kind === kind;
    })
    .map((p) => (traitOf(p)?.strength ?? 0) / 20)
    .sort((a, b) => b - a)
    .reduce((sum, value, i) => sum + value * 0.5 ** i, 0);
}
export function opportunityMultiplier(
  own: Squad,
  opponent: Squad,
  ownAvailable?: Set<string>,
  oppAvailable?: Set<string>,
): number {
  return (
    (1 + Math.min(0.16, 0.16 * stackedTrait(own, "Passer", ownAvailable))) *
    (1 - Math.min(0.22, 0.22 * stackedTrait(opponent, "Defender", oppAvailable)))
  );
}
export function traitConversion(
  base: number,
  shooter: Player | null,
  keeper: Player | null,
): number {
  const finishing = shooter ? traitOf(shooter) : undefined;
  const keeping = keeper ? traitOf(keeper) : undefined;
  return Math.min(
    0.98,
    base *
      (1 + (finishing?.kind === "Finisher" ? finishing.strength / 100 : 0)) *
      (1 - (keeping?.kind === "Keeper" ? (0.22 * keeping.strength) / 20 : 0)),
  );
}
