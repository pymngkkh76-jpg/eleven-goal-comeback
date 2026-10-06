/**
 * Display-only club identity for UCL players. Never used by chemistry.
 */
import { clubIdsForCareerProfile } from "./chemistry";
import { UCL_CLUB_BY_ID, type UclHistoricalPlayer } from "./data";
import type { Squad } from "../engine";
import { uclSquadHistorical, uclTeamCrest } from "./adapter";

const RAW = `marc_andre_ter_stegen:barcelona dani_alves:barcelona gerard_pique:barcelona javier_mascherano:barcelona jordi_alba:barcelona sergio_busquets:barcelona ivan_rakitic:sevilla andres_iniesta:barcelona lionel_messi:barcelona luis_suarez:barcelona neymar:barcelona keylor_navas:real_madrid dani_carvajal:real_madrid sergio_ramos:real_madrid raphael_varane:real_madrid marcelo:real_madrid casemiro:real_madrid luka_modric:real_madrid toni_kroos:real_madrid gareth_bale:real_madrid karim_benzema:real_madrid cristiano_ronaldo:real_madrid manuel_neuer:bayern_munich philipp_lahm:bayern_munich jerome_boateng:bayern_munich dante:nice david_alaba:bayern_munich javi_martinez:bayern_munich bastian_schweinsteiger:bayern_munich thomas_muller:bayern_munich arjen_robben:bayern_munich mario_mandzukic:juventus franck_ribery:bayern_munich roman_weidenfeller:borussia_dortmund ukasz_piszczek:borussia_dortmund neven_subotic:borussia_dortmund mats_hummels:borussia_dortmund marcel_schmelzer:borussia_dortmund sven_bender:borussia_dortmund ilkay_gundogan:manchester_city mario_gotze:borussia_dortmund jakub_baszczykowski:borussia_dortmund robert_lewandowski:bayern_munich marco_reus:borussia_dortmund edwin_van_der_sar:manchester_united wes_brown:manchester_united rio_ferdinand:manchester_united nemanja_vidic:manchester_united patrice_evra:manchester_united michael_carrick:manchester_united paul_scholes:manchester_united owen_hargreaves:bayern_munich wayne_rooney:manchester_united carlos_tevez:manchester_city petr_cech:chelsea jose_bosingwa:porto gary_cahill:chelsea david_luiz:chelsea ashley_cole:chelsea john_obi_mikel:chelsea frank_lampard:chelsea juan_mata:manchester_united salomon_kalou:chelsea didier_drogba:chelsea ryan_bertrand:southampton alisson:liverpool trent_alexander_arnold:liverpool joel_matip:schalke_04 virgil_van_dijk:liverpool andrew_robertson:liverpool fabinho:liverpool jordan_henderson:liverpool georginio_wijnaldum:psv mohamed_salah:liverpool roberto_firmino:liverpool sadio_mane:liverpool ederson:manchester_city kyle_walker:manchester_city ruben_dias:manchester_city manuel_akanji:manchester_city nathan_ake:manchester_city rodri:manchester_city kevin_de_bruyne:manchester_city bernardo_silva:manchester_city erling_haaland:manchester_city jack_grealish:aston_villa julio_cesar:inter maicon:inter lucio:bayern_munich walter_samuel:inter cristian_chivu:inter esteban_cambiasso:inter javier_zanetti:inter wesley_sneijder:galatasaray samuel_eto_o:barcelona diego_milito:inter goran_pandev:genoa dida:ac_milan massimo_oddo:lazio alessandro_nesta:ac_milan paolo_maldini:ac_milan marek_jankulovski:ac_milan gennaro_gattuso:ac_milan andrea_pirlo:ac_milan clarence_seedorf:ac_milan kaka:ac_milan filippo_inzaghi:ac_milan massimo_ambrosini:ac_milan gianluigi_buffon:juventus stephan_lichtsteiner:juventus andrea_barzagli:juventus leonardo_bonucci:juventus claudio_marchisio:juventus arturo_vidal:juventus paul_pogba:juventus alvaro_morata:atletico_madrid thibaut_courtois:real_madrid juanfran:atletico_madrid diego_godin:atletico_madrid miranda:atletico_madrid filipe_luis:atletico_madrid gabi:atletico_madrid tiago:atletico_madrid koke:atletico_madrid raul_garcia:athletic_club diego_costa:atletico_madrid david_villa:valencia jens_lehmann:arsenal emmanuel_eboue:arsenal kolo_toure:arsenal sol_campbell:tottenham_hotspur gilberto_silva:arsenal cesc_fabregas:arsenal alexander_hleb:stuttgart freddie_ljungberg:arsenal thierry_henry:arsenal robert_pires:arsenal gianluigi_donnarumma:ac_milan achraf_hakimi:paris_saint_germain marquinhos:paris_saint_germain willian_pacho:eintracht_frankfurt nuno_mendes:paris_saint_germain vitinha:paris_saint_germain joao_neves:benfica fabian_ruiz:napoli desire_doue:rennes ousmane_dembele:barcelona khvicha_kvaratskhelia:napoli andre_onana:ajax noussair_mazraoui:ajax matthijs_de_ligt:ajax daley_blind:ajax nicolas_tagliafico:ajax lasse_schone:ajax frenkie_de_jong:barcelona donny_van_de_beek:ajax hakim_ziyech:ajax dusan_tadic:ajax david_neres:ajax hugo_lloris:tottenham_hotspur kieran_trippier:newcastle_united toby_alderweireld:tottenham_hotspur jan_vertonghen:tottenham_hotspur danny_rose:tottenham_hotspur harry_winks:tottenham_hotspur moussa_sissoko:tottenham_hotspur christian_eriksen:tottenham_hotspur lucas_moura:tottenham_hotspur harry_kane:tottenham_hotspur son_heung_min:tottenham_hotspur danijel_subasic:monaco djibril_sidibe:monaco kamil_glik:torino jemerson:monaco benjamin_mendy:manchester_city tiemoue_bakayoko:monaco thomas_lemar:atletico_madrid radamel_falcao:monaco kylian_mbappe:paris_saint_germain alessandro_florenzi:roma kostas_manolas:roma federico_fazio:roma aleksandar_kolarov:manchester_city daniele_de_rossi:roma kevin_strootman:roma radja_nainggolan:roma cengiz_under:roma edin_dzeko:roma diego_perotti:sevilla alex_meret:napoli giovanni_di_lorenzo:napoli amir_rrahmani:napoli kim_min_jae:bayern_munich mario_rui:napoli stanislav_lobotka:napoli andre_frank_zambo_anguissa:napoli piotr_zielinski:napoli matteo_politano:napoli victor_osimhen:napoli atsuto_uchida:schalke_04 benedikt_howedes:schalke_04 christoph_metzelder:borussia_dortmund hans_sarpei:bayer_leverkusen jose_manuel_jurado:atletico_madrid julian_draxler:paris_saint_germain jefferson_farfan:schalke_04 raul:real_madrid edu:schalke_04`;

export const UCL_PRIMARY_CLUB: Record<string, string> = Object.fromEntries(
  RAW.split(/\s+/).map((pair) => pair.split(":") as [string, string]),
);

/** Crest URL or null when the club or its artwork is missing. */
export function clubCrest(clubId: string | null | undefined): string | null {
  if (!clubId) return null;
  return UCL_CLUB_BY_ID[clubId]?.crestAsset || null;
}

export function primaryClubCrest(p: UclHistoricalPlayer | null): string | null {
  return p ? clubCrest(UCL_PRIMARY_CLUB[p.careerProfileId]) : null;
}

/**
 * Squad-aware "represented club core" per player (visual only, recomputed per pick).
 * Each player shows the eligible club shared with the most OTHER current XI players.
 * Ties: larger whole-XI core → historical-card club → clubId order (coherent clusters).
 * No shared club → historical-card club when eligible, else primary career club.
 */
export function representedCores(xi: UclHistoricalPlayer[]): Map<string, string> {
  const counts = new Map<string, number>();
  for (const p of xi)
    for (const c of clubIdsForCareerProfile(p.careerProfileId))
      counts.set(c, (counts.get(c) ?? 0) + 1);
  const out = new Map<string, string>();
  for (const p of xi) {
    const clubs = [...clubIdsForCareerProfile(p.careerProfileId)];
    if (!clubs.length) continue;
    const card = Object.values(UCL_CLUB_BY_ID).find((c) => c.displayName === p.team)?.clubId;
    const others = (c: string) => (counts.get(c) ?? 0) - 1;
    const best = Math.max(...clubs.map(others));
    if (best <= 0) {
      const primary = UCL_PRIMARY_CLUB[p.careerProfileId];
      out.set(
        p.historicalPlayerId,
        card && clubs.includes(card)
          ? card
          : primary && clubs.includes(primary)
            ? primary
            : [...clubs].sort()[0],
      );
      continue;
    }
    const tied = clubs.filter((c) => others(c) === best).sort();
    out.set(p.historicalPlayerId, card && tied.includes(card) ? card : tied[0]);
  }
  return out;
}

/** Shared display-only crest selection for draft, completed XI and share artwork. */
export function representedSquadCrests(squad: Squad): Record<string, string | null> {
  const cores = representedCores(uclSquadHistorical(squad));
  const crests: Record<string, string | null> = {};
  for (const p of Object.values(squad)) {
    if (p) crests[p.id] = clubCrest(cores.get(p.id)) ?? uclTeamCrest(p);
  }
  return crests;
}
