/**
 * UCL → Classic adapter.
 *
 * Converts the UCL historical-player universe into the classic Player/Team
 * shape so the existing draft pipeline (slots, feasibility, match engine,
 * recordMatch) keeps working unchanged. Player ids are the historical ids and
 * team ids are namespaced so they can never collide with classic team ids.
 */
import type { Player, Team, Tier } from "@/game/data";
import { draftFeasible, teamRating, type Squad, type Strength } from "@/game/engine";
import {
  UCL_CLUBS,
  UCL_CLUB_BY_ID,
  UCL_PLAYERS,
  UCL_PLAYERS_BY_TEAM,
  UCL_PROFILE_BY_ID,
  type UclHistoricalPlayer,
} from "./data";
import { uclChemistry } from "./chemistry";

export type MultiplayerMode = "classic" | "ucl";
export const UCL_TEAM_PREFIX = "ucl:";

const uclToPlayer = (p: UclHistoricalPlayer): Player => ({
  id: p.historicalPlayerId,
  name: p.name,
  nation: p.nationality,
  positions: p.positions,
  ovr: p.ovr,
  club: p.team,
  season: p.season,
});

export const UCL_PLAYER_BY_ID: Record<string, Player> = Object.fromEntries(
  UCL_PLAYERS.map((p) => [p.historicalPlayerId, uclToPlayer(p)]),
);

const UCL_HISTORICAL_BY_ID: Record<string, UclHistoricalPlayer> = Object.fromEntries(
  UCL_PLAYERS.map((p) => [p.historicalPlayerId, p]),
);

const tierForAvg = (avg: number): Tier =>
  avg >= 86
    ? "legendary"
    : avg >= 84
      ? "exceptional"
      : avg >= 82
        ? "verygood"
        : avg >= 80
          ? "okay"
          : "average";

const uclTeamId = (team: string, season: string) => `${UCL_TEAM_PREFIX}${team}|${season}`;

export const UCL_TEAMS: Team[] = Object.entries(UCL_PLAYERS_BY_TEAM).map(([key, players]) => {
  const [team, season] = key.split("|");
  const avg = players.reduce((sum, p) => sum + p.ovr, 0) / Math.max(1, players.length);
  return {
    id: uclTeamId(team, season),
    club: team,
    season,
    tier: tierForAvg(avg),
    players: players.map(uclToPlayer),
  };
});

export const UCL_TEAM_BY_ID: Record<string, Team> = Object.fromEntries(
  UCL_TEAMS.map((t) => [t.id, t]),
);

/** 11 distinct UCL teams that can always complete a legal 4-3-3. */
export function generateUclDraft(): Team[] {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const teams = [...UCL_TEAMS].sort(() => Math.random() - 0.5).slice(0, 11);
    if (draftFeasible(teams)) return teams;
  }
  return UCL_TEAMS.slice(0, 11);
}

/**
 * Calibrated UCL-only strength (100,000 legal XI samples, seed 0x5eed1234),
 * with Chemistry driven by UCL career overlaps and Rating normalized for the
 * UCL rating band.
 */
export function uclStrengthOf(squad: Squad): Strength {
  const players = Object.values(squad) as Player[];
  if (!players.length) return { rating: 0, chem: 0, value: 0 };
  const rating = teamRating(squad);
  const hist = players.map((p) => UCL_HISTORICAL_BY_ID[p.id]).filter(Boolean);
  const chem = uclChemistry(hist).chemistry;
  const ratingScore = Math.max(0, Math.min(100, ((rating - 80) / 9) * 100));
  // Pool standard deviations: rating 11.44, chemistry 11.82;
  // inverse-SD weights equalize practical contribution, without changing either input.
  const value = (ratingScore * 0.5081 + chem * 0.4919) / 100;
  return { rating, chem, value: Math.max(0, Math.min(1, value)) };
}

const CLUB_BY_DISPLAY = new Map(UCL_CLUBS.map((c) => [c.displayName, c]));

export function uclHistoricalOf(p: Player): UclHistoricalPlayer | null {
  return UCL_HISTORICAL_BY_ID[p.id] ?? null;
}

export function uclSquadHistorical(squad: Squad): UclHistoricalPlayer[] {
  return (Object.values(squad) as Player[]).map((p) => UCL_HISTORICAL_BY_ID[p.id]).filter(Boolean);
}

/** Crest of the historical team a UCL player belongs to. */
export function uclTeamCrest(p: Player): string | null {
  const hist = UCL_HISTORICAL_BY_ID[p.id];
  if (!hist) return null;
  return CLUB_BY_DISPLAY.get(hist.team)?.crestAsset ?? null;
}

/** Eligible European top-flight career clubs of a UCL player, in career order. */
export function uclCareerClubs(p: UclHistoricalPlayer) {
  const ids = UCL_PROFILE_BY_ID[p.careerProfileId]?.europeanTopFlightClubIds ?? [];
  return ids.map((id) => UCL_CLUB_BY_ID[id]).filter(Boolean);
}
