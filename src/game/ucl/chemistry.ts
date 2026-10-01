import {
  UCL_PROFILE_BY_ID,
  type UclHistoricalPlayer,
} from "./data";

const CHEM_ANCHORS = [
  [0, 0],
  [5, 15],
  [10, 30],
  [15, 45],
  [20, 60],
  [25, 80],
  [28, 90],
  [30, 100],
] as const;

const clubSetCache = new Map<string, Set<string>>();

export function clubIdsForCareerProfile(careerProfileId: string): Set<string> {
  const cached = clubSetCache.get(careerProfileId);
  if (cached) return cached;

  const profile = UCL_PROFILE_BY_ID[careerProfileId];
  const set = new Set(profile?.europeanTopFlightClubIds ?? []);
  clubSetCache.set(careerProfileId, set);
  return set;
}

export function sharedEligibleClubs(
  a: UclHistoricalPlayer,
  b: UclHistoricalPlayer,
): string[] {
  const aClubs = clubIdsForCareerProfile(a.careerProfileId);
  const bClubs = clubIdsForCareerProfile(b.careerProfileId);
  const small = aClubs.size <= bClubs.size ? aClubs : bClubs;
  const large = small === aClubs ? bClubs : aClubs;
  return [...small].filter((clubId) => large.has(clubId));
}

/**
 * FINAL UCL RULE:
 * One unique player pair = at most one connection,
 * even if that pair shares multiple eligible European top-flight clubs.
 */
export function uclConnectionCount(players: UclHistoricalPlayer[]): number {
  let connections = 0;
  for (let i = 0; i < players.length; i += 1) {
    for (let j = i + 1; j < players.length; j += 1) {
      if (sharedEligibleClubs(players[i], players[j]).length > 0) connections += 1;
    }
  }
  return connections;
}

/**
 * Frozen v1.0 curve. Linear interpolation between anchors, nearest integer.
 * 30+ connections = 100 Chemistry.
 */
export function uclChemistryFromConnections(connections: number): number {
  const c = Math.max(0, Math.floor(connections));
  if (c >= 30) return 100;

  for (let i = 0; i < CHEM_ANCHORS.length - 1; i += 1) {
    const [x1, y1] = CHEM_ANCHORS[i];
    const [x2, y2] = CHEM_ANCHORS[i + 1];
    if (c >= x1 && c <= x2) {
      const t = (c - x1) / (x2 - x1);
      return Math.round(y1 + (y2 - y1) * t);
    }
  }
  return 0;
}

export function uclChemistry(players: UclHistoricalPlayer[]): {
  connections: number;
  chemistry: number;
} {
  const connections = uclConnectionCount(players);
  return { connections, chemistry: uclChemistryFromConnections(connections) };
}

/**
 * Draft UI helper only. This exposes LOCAL candidate connection information,
 * never the squad's total/predicted Chemistry.
 */
export function candidateClubConnections(
  candidate: UclHistoricalPlayer,
  drafted: UclHistoricalPlayer[],
): Array<{ clubId: string; connectedPlayerNames: string[] }> {
  const candidateClubs = clubIdsForCareerProfile(candidate.careerProfileId);
  const byClub = new Map<string, string[]>();

  for (const clubId of candidateClubs) byClub.set(clubId, []);

  for (const existing of drafted) {
    const existingClubs = clubIdsForCareerProfile(existing.careerProfileId);
    for (const clubId of candidateClubs) {
      if (existingClubs.has(clubId)) byClub.get(clubId)!.push(existing.name);
    }
  }

  return [...byClub.entries()].map(([clubId, connectedPlayerNames]) => ({
    clubId,
    connectedPlayerNames,
  }));
}

export function connectionLabel(names: string[]): string | null {
  if (names.length === 0) return null;
  if (names.length === 1) return `Connection: ${names[0]}`;
  return `${names.length} Connections`;
}
