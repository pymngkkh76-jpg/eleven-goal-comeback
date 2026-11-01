// GENERATED FROM THE FROZEN UCL MODE DATABASE.
// Do not hand-edit player ratings, positions, or career histories here.
// Nationality is retained as canonical metadata but is NOT used or displayed by UCL Mode.

export type UclPosition =
  | "GK" | "RB" | "CB" | "LB" | "CDM" | "CM" | "CAM" | "RW" | "LW" | "ST";

export interface UclHistoricalPlayer {
  historicalPlayerId: string;
  name: string;
  team: string;
  season: string;
  positions: UclPosition[];
  ovr: number;
  nationality: string;
  careerProfileId: string;
}

export interface UclCareerProfile {
  careerProfileId: string;
  name: string;
  nationality: string;
  europeanTopFlightClubIds: string[];
}

export interface UclClub {
  clubId: string;
  displayName: string;
  crestAsset: string;
}

export const UCL_PLAYERS: UclHistoricalPlayer[] = [
  {
    "historicalPlayerId": "marc_andre_ter_stegen_barcelona_2014_15",
    "name": "Marc-André ter Stegen",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "GK"
    ],
    "ovr": 87,
    "nationality": "Germany",
    "careerProfileId": "marc_andre_ter_stegen"
  },
  {
    "historicalPlayerId": "dani_alves_barcelona_2014_15",
    "name": "Dani Alves",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "RB"
    ],
    "ovr": 88,
    "nationality": "Brazil",
    "careerProfileId": "dani_alves"
  },
  {
    "historicalPlayerId": "gerard_pique_barcelona_2014_15",
    "name": "Gerard Piqué",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "CB"
    ],
    "ovr": 90,
    "nationality": "Spain",
    "careerProfileId": "gerard_pique"
  },
  {
    "historicalPlayerId": "javier_mascherano_barcelona_2014_15",
    "name": "Javier Mascherano",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "Argentina",
    "careerProfileId": "javier_mascherano"
  },
  {
    "historicalPlayerId": "jordi_alba_barcelona_2014_15",
    "name": "Jordi Alba",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "LB"
    ],
    "ovr": 87,
    "nationality": "Spain",
    "careerProfileId": "jordi_alba"
  },
  {
    "historicalPlayerId": "sergio_busquets_barcelona_2014_15",
    "name": "Sergio Busquets",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "CDM"
    ],
    "ovr": 91,
    "nationality": "Spain",
    "careerProfileId": "sergio_busquets"
  },
  {
    "historicalPlayerId": "ivan_rakitic_barcelona_2014_15",
    "name": "Ivan Rakitić",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "CM"
    ],
    "ovr": 87,
    "nationality": "Croatia",
    "careerProfileId": "ivan_rakitic"
  },
  {
    "historicalPlayerId": "andres_iniesta_barcelona_2014_15",
    "name": "Andrés Iniesta",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "CM"
    ],
    "ovr": 90,
    "nationality": "Spain",
    "careerProfileId": "andres_iniesta"
  },
  {
    "historicalPlayerId": "lionel_messi_barcelona_2014_15",
    "name": "Lionel Messi",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "RW"
    ],
    "ovr": 95,
    "nationality": "Argentina",
    "careerProfileId": "lionel_messi"
  },
  {
    "historicalPlayerId": "luis_suarez_barcelona_2014_15",
    "name": "Luis Suárez",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "ST"
    ],
    "ovr": 92,
    "nationality": "Uruguay",
    "careerProfileId": "luis_suarez"
  },
  {
    "historicalPlayerId": "neymar_barcelona_2014_15",
    "name": "Neymar",
    "team": "Barcelona",
    "season": "2014/15",
    "positions": [
      "LW"
    ],
    "ovr": 91,
    "nationality": "Brazil",
    "careerProfileId": "neymar"
  },
  {
    "historicalPlayerId": "keylor_navas_real_madrid_2016_17",
    "name": "Keylor Navas",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "GK"
    ],
    "ovr": 87,
    "nationality": "Costa Rica",
    "careerProfileId": "keylor_navas"
  },
  {
    "historicalPlayerId": "dani_carvajal_real_madrid_2016_17",
    "name": "Dani Carvajal",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "RB"
    ],
    "ovr": 87,
    "nationality": "Spain",
    "careerProfileId": "dani_carvajal"
  },
  {
    "historicalPlayerId": "sergio_ramos_real_madrid_2016_17",
    "name": "Sergio Ramos",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "CB"
    ],
    "ovr": 91,
    "nationality": "Spain",
    "careerProfileId": "sergio_ramos"
  },
  {
    "historicalPlayerId": "raphael_varane_real_madrid_2016_17",
    "name": "Raphaël Varane",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "France",
    "careerProfileId": "raphael_varane"
  },
  {
    "historicalPlayerId": "marcelo_real_madrid_2016_17",
    "name": "Marcelo",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "LB"
    ],
    "ovr": 90,
    "nationality": "Brazil",
    "careerProfileId": "marcelo"
  },
  {
    "historicalPlayerId": "casemiro_real_madrid_2016_17",
    "name": "Casemiro",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "CDM"
    ],
    "ovr": 88,
    "nationality": "Brazil",
    "careerProfileId": "casemiro"
  },
  {
    "historicalPlayerId": "luka_modric_real_madrid_2016_17",
    "name": "Luka Modrić",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "CM"
    ],
    "ovr": 91,
    "nationality": "Croatia",
    "careerProfileId": "luka_modric"
  },
  {
    "historicalPlayerId": "toni_kroos_real_madrid_2016_17",
    "name": "Toni Kroos",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "CM"
    ],
    "ovr": 91,
    "nationality": "Germany",
    "careerProfileId": "toni_kroos"
  },
  {
    "historicalPlayerId": "gareth_bale_real_madrid_2016_17",
    "name": "Gareth Bale",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "RW"
    ],
    "ovr": 89,
    "nationality": "Wales",
    "careerProfileId": "gareth_bale"
  },
  {
    "historicalPlayerId": "karim_benzema_real_madrid_2016_17",
    "name": "Karim Benzema",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "ST"
    ],
    "ovr": 89,
    "nationality": "France",
    "careerProfileId": "karim_benzema"
  },
  {
    "historicalPlayerId": "cristiano_ronaldo_real_madrid_2016_17",
    "name": "Cristiano Ronaldo",
    "team": "Real Madrid",
    "season": "2016/17",
    "positions": [
      "LW",
      "ST"
    ],
    "ovr": 95,
    "nationality": "Portugal",
    "careerProfileId": "cristiano_ronaldo"
  },
  {
    "historicalPlayerId": "manuel_neuer_bayern_munich_2012_13",
    "name": "Manuel Neuer",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "GK"
    ],
    "ovr": 91,
    "nationality": "Germany",
    "careerProfileId": "manuel_neuer"
  },
  {
    "historicalPlayerId": "philipp_lahm_bayern_munich_2012_13",
    "name": "Philipp Lahm",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "RB"
    ],
    "ovr": 91,
    "nationality": "Germany",
    "careerProfileId": "philipp_lahm"
  },
  {
    "historicalPlayerId": "jerome_boateng_bayern_munich_2012_13",
    "name": "Jérôme Boateng",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "CB"
    ],
    "ovr": 86,
    "nationality": "Germany",
    "careerProfileId": "jerome_boateng"
  },
  {
    "historicalPlayerId": "dante_bayern_munich_2012_13",
    "name": "Dante",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "Brazil",
    "careerProfileId": "dante"
  },
  {
    "historicalPlayerId": "david_alaba_bayern_munich_2012_13",
    "name": "David Alaba",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "LB"
    ],
    "ovr": 87,
    "nationality": "Austria",
    "careerProfileId": "david_alaba"
  },
  {
    "historicalPlayerId": "javi_martinez_bayern_munich_2012_13",
    "name": "Javi Martínez",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "CDM"
    ],
    "ovr": 88,
    "nationality": "Spain",
    "careerProfileId": "javi_martinez"
  },
  {
    "historicalPlayerId": "bastian_schweinsteiger_bayern_munich_2012_13",
    "name": "Bastian Schweinsteiger",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "CM"
    ],
    "ovr": 90,
    "nationality": "Germany",
    "careerProfileId": "bastian_schweinsteiger"
  },
  {
    "historicalPlayerId": "thomas_muller_bayern_munich_2012_13",
    "name": "Thomas Müller",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "CAM",
      "RW"
    ],
    "ovr": 89,
    "nationality": "Germany",
    "careerProfileId": "thomas_muller"
  },
  {
    "historicalPlayerId": "arjen_robben_bayern_munich_2012_13",
    "name": "Arjen Robben",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "RW"
    ],
    "ovr": 90,
    "nationality": "Netherlands",
    "careerProfileId": "arjen_robben"
  },
  {
    "historicalPlayerId": "mario_mandzukic_bayern_munich_2012_13",
    "name": "Mario Mandžukić",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "ST"
    ],
    "ovr": 87,
    "nationality": "Croatia",
    "careerProfileId": "mario_mandzukic"
  },
  {
    "historicalPlayerId": "franck_ribery_bayern_munich_2012_13",
    "name": "Franck Ribéry",
    "team": "Bayern Munich",
    "season": "2012/13",
    "positions": [
      "LW"
    ],
    "ovr": 92,
    "nationality": "France",
    "careerProfileId": "franck_ribery"
  },
  {
    "historicalPlayerId": "roman_weidenfeller_borussia_dortmund_2012_13",
    "name": "Roman Weidenfeller",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "GK"
    ],
    "ovr": 85,
    "nationality": "Germany",
    "careerProfileId": "roman_weidenfeller"
  },
  {
    "historicalPlayerId": "ukasz_piszczek_borussia_dortmund_2012_13",
    "name": "Łukasz Piszczek",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "RB"
    ],
    "ovr": 86,
    "nationality": "Poland",
    "careerProfileId": "ukasz_piszczek"
  },
  {
    "historicalPlayerId": "neven_subotic_borussia_dortmund_2012_13",
    "name": "Neven Subotić",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "CB"
    ],
    "ovr": 84,
    "nationality": "Serbia",
    "careerProfileId": "neven_subotic"
  },
  {
    "historicalPlayerId": "mats_hummels_borussia_dortmund_2012_13",
    "name": "Mats Hummels",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "Germany",
    "careerProfileId": "mats_hummels"
  },
  {
    "historicalPlayerId": "marcel_schmelzer_borussia_dortmund_2012_13",
    "name": "Marcel Schmelzer",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "LB"
    ],
    "ovr": 83,
    "nationality": "Germany",
    "careerProfileId": "marcel_schmelzer"
  },
  {
    "historicalPlayerId": "sven_bender_borussia_dortmund_2012_13",
    "name": "Sven Bender",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "CDM"
    ],
    "ovr": 83,
    "nationality": "Germany",
    "careerProfileId": "sven_bender"
  },
  {
    "historicalPlayerId": "ilkay_gundogan_borussia_dortmund_2012_13",
    "name": "İlkay Gündoğan",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "CM"
    ],
    "ovr": 87,
    "nationality": "Germany",
    "careerProfileId": "ilkay_gundogan"
  },
  {
    "historicalPlayerId": "mario_gotze_borussia_dortmund_2012_13",
    "name": "Mario Götze",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "CM",
      "CAM"
    ],
    "ovr": 88,
    "nationality": "Germany",
    "careerProfileId": "mario_gotze"
  },
  {
    "historicalPlayerId": "jakub_baszczykowski_borussia_dortmund_2012_13",
    "name": "Jakub Błaszczykowski",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "RW"
    ],
    "ovr": 84,
    "nationality": "Poland",
    "careerProfileId": "jakub_baszczykowski"
  },
  {
    "historicalPlayerId": "robert_lewandowski_borussia_dortmund_2012_13",
    "name": "Robert Lewandowski",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "ST"
    ],
    "ovr": 91,
    "nationality": "Poland",
    "careerProfileId": "robert_lewandowski"
  },
  {
    "historicalPlayerId": "marco_reus_borussia_dortmund_2012_13",
    "name": "Marco Reus",
    "team": "Borussia Dortmund",
    "season": "2012/13",
    "positions": [
      "LW"
    ],
    "ovr": 89,
    "nationality": "Germany",
    "careerProfileId": "marco_reus"
  },
  {
    "historicalPlayerId": "edwin_van_der_sar_manchester_united_2007_08",
    "name": "Edwin van der Sar",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "GK"
    ],
    "ovr": 90,
    "nationality": "Netherlands",
    "careerProfileId": "edwin_van_der_sar"
  },
  {
    "historicalPlayerId": "wes_brown_manchester_united_2007_08",
    "name": "Wes Brown",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "RB"
    ],
    "ovr": 82,
    "nationality": "England",
    "careerProfileId": "wes_brown"
  },
  {
    "historicalPlayerId": "rio_ferdinand_manchester_united_2007_08",
    "name": "Rio Ferdinand",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "CB"
    ],
    "ovr": 91,
    "nationality": "England",
    "careerProfileId": "rio_ferdinand"
  },
  {
    "historicalPlayerId": "nemanja_vidic_manchester_united_2007_08",
    "name": "Nemanja Vidić",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "CB"
    ],
    "ovr": 90,
    "nationality": "Serbia",
    "careerProfileId": "nemanja_vidic"
  },
  {
    "historicalPlayerId": "patrice_evra_manchester_united_2007_08",
    "name": "Patrice Evra",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "LB"
    ],
    "ovr": 87,
    "nationality": "France",
    "careerProfileId": "patrice_evra"
  },
  {
    "historicalPlayerId": "michael_carrick_manchester_united_2007_08",
    "name": "Michael Carrick",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "CDM",
      "CM"
    ],
    "ovr": 86,
    "nationality": "England",
    "careerProfileId": "michael_carrick"
  },
  {
    "historicalPlayerId": "paul_scholes_manchester_united_2007_08",
    "name": "Paul Scholes",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "CM"
    ],
    "ovr": 88,
    "nationality": "England",
    "careerProfileId": "paul_scholes"
  },
  {
    "historicalPlayerId": "owen_hargreaves_manchester_united_2007_08",
    "name": "Owen Hargreaves",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "CM",
      "CDM"
    ],
    "ovr": 84,
    "nationality": "England",
    "careerProfileId": "owen_hargreaves"
  },
  {
    "historicalPlayerId": "cristiano_ronaldo_manchester_united_2007_08",
    "name": "Cristiano Ronaldo",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "RW"
    ],
    "ovr": 93,
    "nationality": "Portugal",
    "careerProfileId": "cristiano_ronaldo"
  },
  {
    "historicalPlayerId": "wayne_rooney_manchester_united_2007_08",
    "name": "Wayne Rooney",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "ST"
    ],
    "ovr": 90,
    "nationality": "England",
    "careerProfileId": "wayne_rooney"
  },
  {
    "historicalPlayerId": "carlos_tevez_manchester_united_2007_08",
    "name": "Carlos Tévez",
    "team": "Manchester United",
    "season": "2007/08",
    "positions": [
      "ST",
      "LW"
    ],
    "ovr": 87,
    "nationality": "Argentina",
    "careerProfileId": "carlos_tevez"
  },
  {
    "historicalPlayerId": "petr_cech_chelsea_2011_12",
    "name": "Petr Čech",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "GK"
    ],
    "ovr": 91,
    "nationality": "Czech Republic",
    "careerProfileId": "petr_cech"
  },
  {
    "historicalPlayerId": "jose_bosingwa_chelsea_2011_12",
    "name": "José Bosingwa",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "RB"
    ],
    "ovr": 81,
    "nationality": "Portugal",
    "careerProfileId": "jose_bosingwa"
  },
  {
    "historicalPlayerId": "gary_cahill_chelsea_2011_12",
    "name": "Gary Cahill",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "CB"
    ],
    "ovr": 84,
    "nationality": "England",
    "careerProfileId": "gary_cahill"
  },
  {
    "historicalPlayerId": "david_luiz_chelsea_2011_12",
    "name": "David Luiz",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "CB"
    ],
    "ovr": 85,
    "nationality": "Brazil",
    "careerProfileId": "david_luiz"
  },
  {
    "historicalPlayerId": "ashley_cole_chelsea_2011_12",
    "name": "Ashley Cole",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "LB"
    ],
    "ovr": 88,
    "nationality": "England",
    "careerProfileId": "ashley_cole"
  },
  {
    "historicalPlayerId": "john_obi_mikel_chelsea_2011_12",
    "name": "John Obi Mikel",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "CDM"
    ],
    "ovr": 83,
    "nationality": "Nigeria",
    "careerProfileId": "john_obi_mikel"
  },
  {
    "historicalPlayerId": "frank_lampard_chelsea_2011_12",
    "name": "Frank Lampard",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "CM"
    ],
    "ovr": 89,
    "nationality": "England",
    "careerProfileId": "frank_lampard"
  },
  {
    "historicalPlayerId": "juan_mata_chelsea_2011_12",
    "name": "Juan Mata",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "CM",
      "CAM"
    ],
    "ovr": 88,
    "nationality": "Spain",
    "careerProfileId": "juan_mata"
  },
  {
    "historicalPlayerId": "salomon_kalou_chelsea_2011_12",
    "name": "Salomon Kalou",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "RW"
    ],
    "ovr": 81,
    "nationality": "Ivory Coast",
    "careerProfileId": "salomon_kalou"
  },
  {
    "historicalPlayerId": "didier_drogba_chelsea_2011_12",
    "name": "Didier Drogba",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "ST"
    ],
    "ovr": 91,
    "nationality": "Ivory Coast",
    "careerProfileId": "didier_drogba"
  },
  {
    "historicalPlayerId": "ryan_bertrand_chelsea_2011_12",
    "name": "Ryan Bertrand",
    "team": "Chelsea",
    "season": "2011/12",
    "positions": [
      "LW",
      "LB"
    ],
    "ovr": 78,
    "nationality": "England",
    "careerProfileId": "ryan_bertrand"
  },
  {
    "historicalPlayerId": "alisson_liverpool_2018_19",
    "name": "Alisson",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "GK"
    ],
    "ovr": 90,
    "nationality": "Brazil",
    "careerProfileId": "alisson"
  },
  {
    "historicalPlayerId": "trent_alexander_arnold_liverpool_2018_19",
    "name": "Trent Alexander-Arnold",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "RB"
    ],
    "ovr": 87,
    "nationality": "England",
    "careerProfileId": "trent_alexander_arnold"
  },
  {
    "historicalPlayerId": "joel_matip_liverpool_2018_19",
    "name": "Joël Matip",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "CB"
    ],
    "ovr": 84,
    "nationality": "Cameroon",
    "careerProfileId": "joel_matip"
  },
  {
    "historicalPlayerId": "virgil_van_dijk_liverpool_2018_19",
    "name": "Virgil van Dijk",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "CB"
    ],
    "ovr": 92,
    "nationality": "Netherlands",
    "careerProfileId": "virgil_van_dijk"
  },
  {
    "historicalPlayerId": "andrew_robertson_liverpool_2018_19",
    "name": "Andrew Robertson",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "LB"
    ],
    "ovr": 88,
    "nationality": "Scotland",
    "careerProfileId": "andrew_robertson"
  },
  {
    "historicalPlayerId": "fabinho_liverpool_2018_19",
    "name": "Fabinho",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "CDM"
    ],
    "ovr": 88,
    "nationality": "Brazil",
    "careerProfileId": "fabinho"
  },
  {
    "historicalPlayerId": "jordan_henderson_liverpool_2018_19",
    "name": "Jordan Henderson",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "CM"
    ],
    "ovr": 84,
    "nationality": "England",
    "careerProfileId": "jordan_henderson"
  },
  {
    "historicalPlayerId": "georginio_wijnaldum_liverpool_2018_19",
    "name": "Georginio Wijnaldum",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "CM"
    ],
    "ovr": 85,
    "nationality": "Netherlands",
    "careerProfileId": "georginio_wijnaldum"
  },
  {
    "historicalPlayerId": "mohamed_salah_liverpool_2018_19",
    "name": "Mohamed Salah",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "RW"
    ],
    "ovr": 91,
    "nationality": "Egypt",
    "careerProfileId": "mohamed_salah"
  },
  {
    "historicalPlayerId": "roberto_firmino_liverpool_2018_19",
    "name": "Roberto Firmino",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "ST"
    ],
    "ovr": 89,
    "nationality": "Brazil",
    "careerProfileId": "roberto_firmino"
  },
  {
    "historicalPlayerId": "sadio_mane_liverpool_2018_19",
    "name": "Sadio Mané",
    "team": "Liverpool",
    "season": "2018/19",
    "positions": [
      "LW"
    ],
    "ovr": 91,
    "nationality": "Senegal",
    "careerProfileId": "sadio_mane"
  },
  {
    "historicalPlayerId": "ederson_manchester_city_2022_23",
    "name": "Ederson",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "GK"
    ],
    "ovr": 88,
    "nationality": "Brazil",
    "careerProfileId": "ederson"
  },
  {
    "historicalPlayerId": "kyle_walker_manchester_city_2022_23",
    "name": "Kyle Walker",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "RB"
    ],
    "ovr": 87,
    "nationality": "England",
    "careerProfileId": "kyle_walker"
  },
  {
    "historicalPlayerId": "ruben_dias_manchester_city_2022_23",
    "name": "Rúben Dias",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "CB"
    ],
    "ovr": 89,
    "nationality": "Portugal",
    "careerProfileId": "ruben_dias"
  },
  {
    "historicalPlayerId": "manuel_akanji_manchester_city_2022_23",
    "name": "Manuel Akanji",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "CB"
    ],
    "ovr": 85,
    "nationality": "Switzerland",
    "careerProfileId": "manuel_akanji"
  },
  {
    "historicalPlayerId": "nathan_ake_manchester_city_2022_23",
    "name": "Nathan Aké",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "LB",
      "CB"
    ],
    "ovr": 85,
    "nationality": "Netherlands",
    "careerProfileId": "nathan_ake"
  },
  {
    "historicalPlayerId": "rodri_manchester_city_2022_23",
    "name": "Rodri",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "CDM"
    ],
    "ovr": 92,
    "nationality": "Spain",
    "careerProfileId": "rodri"
  },
  {
    "historicalPlayerId": "ilkay_gundogan_manchester_city_2022_23",
    "name": "İlkay Gündoğan",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "CM"
    ],
    "ovr": 89,
    "nationality": "Germany",
    "careerProfileId": "ilkay_gundogan"
  },
  {
    "historicalPlayerId": "kevin_de_bruyne_manchester_city_2022_23",
    "name": "Kevin De Bruyne",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "CM",
      "CAM"
    ],
    "ovr": 92,
    "nationality": "Belgium",
    "careerProfileId": "kevin_de_bruyne"
  },
  {
    "historicalPlayerId": "bernardo_silva_manchester_city_2022_23",
    "name": "Bernardo Silva",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "RW",
      "CM"
    ],
    "ovr": 90,
    "nationality": "Portugal",
    "careerProfileId": "bernardo_silva"
  },
  {
    "historicalPlayerId": "erling_haaland_manchester_city_2022_23",
    "name": "Erling Haaland",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "ST"
    ],
    "ovr": 93,
    "nationality": "Norway",
    "careerProfileId": "erling_haaland"
  },
  {
    "historicalPlayerId": "jack_grealish_manchester_city_2022_23",
    "name": "Jack Grealish",
    "team": "Manchester City",
    "season": "2022/23",
    "positions": [
      "LW"
    ],
    "ovr": 87,
    "nationality": "England",
    "careerProfileId": "jack_grealish"
  },
  {
    "historicalPlayerId": "julio_cesar_inter_2009_10",
    "name": "Júlio César",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "GK"
    ],
    "ovr": 90,
    "nationality": "Brazil",
    "careerProfileId": "julio_cesar"
  },
  {
    "historicalPlayerId": "maicon_inter_2009_10",
    "name": "Maicon",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "RB"
    ],
    "ovr": 91,
    "nationality": "Brazil",
    "careerProfileId": "maicon"
  },
  {
    "historicalPlayerId": "lucio_inter_2009_10",
    "name": "Lúcio",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "CB"
    ],
    "ovr": 89,
    "nationality": "Brazil",
    "careerProfileId": "lucio"
  },
  {
    "historicalPlayerId": "walter_samuel_inter_2009_10",
    "name": "Walter Samuel",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "Argentina",
    "careerProfileId": "walter_samuel"
  },
  {
    "historicalPlayerId": "cristian_chivu_inter_2009_10",
    "name": "Cristian Chivu",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "LB",
      "CB"
    ],
    "ovr": 83,
    "nationality": "Romania",
    "careerProfileId": "cristian_chivu"
  },
  {
    "historicalPlayerId": "esteban_cambiasso_inter_2009_10",
    "name": "Esteban Cambiasso",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "CDM"
    ],
    "ovr": 89,
    "nationality": "Argentina",
    "careerProfileId": "esteban_cambiasso"
  },
  {
    "historicalPlayerId": "javier_zanetti_inter_2009_10",
    "name": "Javier Zanetti",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "CM",
      "RB"
    ],
    "ovr": 88,
    "nationality": "Argentina",
    "careerProfileId": "javier_zanetti"
  },
  {
    "historicalPlayerId": "wesley_sneijder_inter_2009_10",
    "name": "Wesley Sneijder",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "CM",
      "CAM"
    ],
    "ovr": 92,
    "nationality": "Netherlands",
    "careerProfileId": "wesley_sneijder"
  },
  {
    "historicalPlayerId": "samuel_eto_o_inter_2009_10",
    "name": "Samuel Eto'o",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "RW",
      "ST"
    ],
    "ovr": 90,
    "nationality": "Cameroon",
    "careerProfileId": "samuel_eto_o"
  },
  {
    "historicalPlayerId": "diego_milito_inter_2009_10",
    "name": "Diego Milito",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "ST"
    ],
    "ovr": 92,
    "nationality": "Argentina",
    "careerProfileId": "diego_milito"
  },
  {
    "historicalPlayerId": "goran_pandev_inter_2009_10",
    "name": "Goran Pandev",
    "team": "Inter",
    "season": "2009/10",
    "positions": [
      "LW"
    ],
    "ovr": 83,
    "nationality": "North Macedonia",
    "careerProfileId": "goran_pandev"
  },
  {
    "historicalPlayerId": "dida_ac_milan_2006_07",
    "name": "Dida",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "GK"
    ],
    "ovr": 87,
    "nationality": "Brazil",
    "careerProfileId": "dida"
  },
  {
    "historicalPlayerId": "massimo_oddo_ac_milan_2006_07",
    "name": "Massimo Oddo",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "RB"
    ],
    "ovr": 82,
    "nationality": "Italy",
    "careerProfileId": "massimo_oddo"
  },
  {
    "historicalPlayerId": "alessandro_nesta_ac_milan_2006_07",
    "name": "Alessandro Nesta",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "CB"
    ],
    "ovr": 90,
    "nationality": "Italy",
    "careerProfileId": "alessandro_nesta"
  },
  {
    "historicalPlayerId": "paolo_maldini_ac_milan_2006_07",
    "name": "Paolo Maldini",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "CB",
      "LB"
    ],
    "ovr": 89,
    "nationality": "Italy",
    "careerProfileId": "paolo_maldini"
  },
  {
    "historicalPlayerId": "marek_jankulovski_ac_milan_2006_07",
    "name": "Marek Jankulovski",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "LB"
    ],
    "ovr": 82,
    "nationality": "Czech Republic",
    "careerProfileId": "marek_jankulovski"
  },
  {
    "historicalPlayerId": "gennaro_gattuso_ac_milan_2006_07",
    "name": "Gennaro Gattuso",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "CDM"
    ],
    "ovr": 87,
    "nationality": "Italy",
    "careerProfileId": "gennaro_gattuso"
  },
  {
    "historicalPlayerId": "andrea_pirlo_ac_milan_2006_07",
    "name": "Andrea Pirlo",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "CM",
      "CDM"
    ],
    "ovr": 91,
    "nationality": "Italy",
    "careerProfileId": "andrea_pirlo"
  },
  {
    "historicalPlayerId": "clarence_seedorf_ac_milan_2006_07",
    "name": "Clarence Seedorf",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "CM"
    ],
    "ovr": 89,
    "nationality": "Netherlands",
    "careerProfileId": "clarence_seedorf"
  },
  {
    "historicalPlayerId": "kaka_ac_milan_2006_07",
    "name": "Kaká",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "CAM"
    ],
    "ovr": 93,
    "nationality": "Brazil",
    "careerProfileId": "kaka"
  },
  {
    "historicalPlayerId": "filippo_inzaghi_ac_milan_2006_07",
    "name": "Filippo Inzaghi",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "ST"
    ],
    "ovr": 88,
    "nationality": "Italy",
    "careerProfileId": "filippo_inzaghi"
  },
  {
    "historicalPlayerId": "massimo_ambrosini_ac_milan_2006_07",
    "name": "Massimo Ambrosini",
    "team": "AC Milan",
    "season": "2006/07",
    "positions": [
      "CM",
      "CDM"
    ],
    "ovr": 82,
    "nationality": "Italy",
    "careerProfileId": "massimo_ambrosini"
  },
  {
    "historicalPlayerId": "gianluigi_buffon_juventus_2014_15",
    "name": "Gianluigi Buffon",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "GK"
    ],
    "ovr": 91,
    "nationality": "Italy",
    "careerProfileId": "gianluigi_buffon"
  },
  {
    "historicalPlayerId": "stephan_lichtsteiner_juventus_2014_15",
    "name": "Stephan Lichtsteiner",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "RB"
    ],
    "ovr": 85,
    "nationality": "Switzerland",
    "careerProfileId": "stephan_lichtsteiner"
  },
  {
    "historicalPlayerId": "andrea_barzagli_juventus_2014_15",
    "name": "Andrea Barzagli",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "Italy",
    "careerProfileId": "andrea_barzagli"
  },
  {
    "historicalPlayerId": "leonardo_bonucci_juventus_2014_15",
    "name": "Leonardo Bonucci",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "CB"
    ],
    "ovr": 88,
    "nationality": "Italy",
    "careerProfileId": "leonardo_bonucci"
  },
  {
    "historicalPlayerId": "patrice_evra_juventus_2014_15",
    "name": "Patrice Evra",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "LB"
    ],
    "ovr": 83,
    "nationality": "France",
    "careerProfileId": "patrice_evra"
  },
  {
    "historicalPlayerId": "andrea_pirlo_juventus_2014_15",
    "name": "Andrea Pirlo",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "CDM",
      "CM"
    ],
    "ovr": 89,
    "nationality": "Italy",
    "careerProfileId": "andrea_pirlo"
  },
  {
    "historicalPlayerId": "claudio_marchisio_juventus_2014_15",
    "name": "Claudio Marchisio",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "CM"
    ],
    "ovr": 87,
    "nationality": "Italy",
    "careerProfileId": "claudio_marchisio"
  },
  {
    "historicalPlayerId": "arturo_vidal_juventus_2014_15",
    "name": "Arturo Vidal",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "CM",
      "CDM"
    ],
    "ovr": 90,
    "nationality": "Chile",
    "careerProfileId": "arturo_vidal"
  },
  {
    "historicalPlayerId": "paul_pogba_juventus_2014_15",
    "name": "Paul Pogba",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "CM"
    ],
    "ovr": 89,
    "nationality": "France",
    "careerProfileId": "paul_pogba"
  },
  {
    "historicalPlayerId": "carlos_tevez_juventus_2014_15",
    "name": "Carlos Tévez",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "ST",
      "LW"
    ],
    "ovr": 91,
    "nationality": "Argentina",
    "careerProfileId": "carlos_tevez"
  },
  {
    "historicalPlayerId": "alvaro_morata_juventus_2014_15",
    "name": "Álvaro Morata",
    "team": "Juventus",
    "season": "2014/15",
    "positions": [
      "ST"
    ],
    "ovr": 85,
    "nationality": "Spain",
    "careerProfileId": "alvaro_morata"
  },
  {
    "historicalPlayerId": "thibaut_courtois_atletico_madrid_2013_14",
    "name": "Thibaut Courtois",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "GK"
    ],
    "ovr": 90,
    "nationality": "Belgium",
    "careerProfileId": "thibaut_courtois"
  },
  {
    "historicalPlayerId": "juanfran_atletico_madrid_2013_14",
    "name": "Juanfran",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "RB"
    ],
    "ovr": 86,
    "nationality": "Spain",
    "careerProfileId": "juanfran"
  },
  {
    "historicalPlayerId": "diego_godin_atletico_madrid_2013_14",
    "name": "Diego Godín",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "CB"
    ],
    "ovr": 91,
    "nationality": "Uruguay",
    "careerProfileId": "diego_godin"
  },
  {
    "historicalPlayerId": "miranda_atletico_madrid_2013_14",
    "name": "Miranda",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "Brazil",
    "careerProfileId": "miranda"
  },
  {
    "historicalPlayerId": "filipe_luis_atletico_madrid_2013_14",
    "name": "Filipe Luís",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "LB"
    ],
    "ovr": 88,
    "nationality": "Brazil",
    "careerProfileId": "filipe_luis"
  },
  {
    "historicalPlayerId": "gabi_atletico_madrid_2013_14",
    "name": "Gabi",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "CDM",
      "CM"
    ],
    "ovr": 87,
    "nationality": "Spain",
    "careerProfileId": "gabi"
  },
  {
    "historicalPlayerId": "tiago_atletico_madrid_2013_14",
    "name": "Tiago",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "CM",
      "CDM"
    ],
    "ovr": 83,
    "nationality": "Portugal",
    "careerProfileId": "tiago"
  },
  {
    "historicalPlayerId": "koke_atletico_madrid_2013_14",
    "name": "Koke",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "CM"
    ],
    "ovr": 88,
    "nationality": "Spain",
    "careerProfileId": "koke"
  },
  {
    "historicalPlayerId": "raul_garcia_atletico_madrid_2013_14",
    "name": "Raúl García",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "RW",
      "CAM"
    ],
    "ovr": 83,
    "nationality": "Spain",
    "careerProfileId": "raul_garcia"
  },
  {
    "historicalPlayerId": "diego_costa_atletico_madrid_2013_14",
    "name": "Diego Costa",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "ST"
    ],
    "ovr": 91,
    "nationality": "Spain",
    "careerProfileId": "diego_costa"
  },
  {
    "historicalPlayerId": "david_villa_atletico_madrid_2013_14",
    "name": "David Villa",
    "team": "Atlético Madrid",
    "season": "2013/14",
    "positions": [
      "LW",
      "ST"
    ],
    "ovr": 85,
    "nationality": "Spain",
    "careerProfileId": "david_villa"
  },
  {
    "historicalPlayerId": "jens_lehmann_arsenal_2005_06",
    "name": "Jens Lehmann",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "GK"
    ],
    "ovr": 87,
    "nationality": "Germany",
    "careerProfileId": "jens_lehmann"
  },
  {
    "historicalPlayerId": "emmanuel_eboue_arsenal_2005_06",
    "name": "Emmanuel Eboué",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "RB"
    ],
    "ovr": 81,
    "nationality": "Ivory Coast",
    "careerProfileId": "emmanuel_eboue"
  },
  {
    "historicalPlayerId": "kolo_toure_arsenal_2005_06",
    "name": "Kolo Touré",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "CB"
    ],
    "ovr": 86,
    "nationality": "Ivory Coast",
    "careerProfileId": "kolo_toure"
  },
  {
    "historicalPlayerId": "sol_campbell_arsenal_2005_06",
    "name": "Sol Campbell",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "CB"
    ],
    "ovr": 85,
    "nationality": "England",
    "careerProfileId": "sol_campbell"
  },
  {
    "historicalPlayerId": "ashley_cole_arsenal_2005_06",
    "name": "Ashley Cole",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "LB"
    ],
    "ovr": 87,
    "nationality": "England",
    "careerProfileId": "ashley_cole"
  },
  {
    "historicalPlayerId": "gilberto_silva_arsenal_2005_06",
    "name": "Gilberto Silva",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "CDM"
    ],
    "ovr": 86,
    "nationality": "Brazil",
    "careerProfileId": "gilberto_silva"
  },
  {
    "historicalPlayerId": "cesc_fabregas_arsenal_2005_06",
    "name": "Cesc Fàbregas",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "CM"
    ],
    "ovr": 86,
    "nationality": "Spain",
    "careerProfileId": "cesc_fabregas"
  },
  {
    "historicalPlayerId": "alexander_hleb_arsenal_2005_06",
    "name": "Alexander Hleb",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "CM",
      "RW"
    ],
    "ovr": 83,
    "nationality": "Belarus",
    "careerProfileId": "alexander_hleb"
  },
  {
    "historicalPlayerId": "freddie_ljungberg_arsenal_2005_06",
    "name": "Freddie Ljungberg",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "RW"
    ],
    "ovr": 84,
    "nationality": "Sweden",
    "careerProfileId": "freddie_ljungberg"
  },
  {
    "historicalPlayerId": "thierry_henry_arsenal_2005_06",
    "name": "Thierry Henry",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "ST",
      "LW"
    ],
    "ovr": 93,
    "nationality": "France",
    "careerProfileId": "thierry_henry"
  },
  {
    "historicalPlayerId": "robert_pires_arsenal_2005_06",
    "name": "Robert Pires",
    "team": "Arsenal",
    "season": "2005/06",
    "positions": [
      "LW"
    ],
    "ovr": 86,
    "nationality": "France",
    "careerProfileId": "robert_pires"
  },
  {
    "historicalPlayerId": "gianluigi_donnarumma_paris_saint_germain_2024_25",
    "name": "Gianluigi Donnarumma",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "GK"
    ],
    "ovr": 90,
    "nationality": "Italy",
    "careerProfileId": "gianluigi_donnarumma"
  },
  {
    "historicalPlayerId": "achraf_hakimi_paris_saint_germain_2024_25",
    "name": "Achraf Hakimi",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "RB"
    ],
    "ovr": 90,
    "nationality": "Morocco",
    "careerProfileId": "achraf_hakimi"
  },
  {
    "historicalPlayerId": "marquinhos_paris_saint_germain_2024_25",
    "name": "Marquinhos",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "Brazil",
    "careerProfileId": "marquinhos"
  },
  {
    "historicalPlayerId": "willian_pacho_paris_saint_germain_2024_25",
    "name": "Willian Pacho",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "CB"
    ],
    "ovr": 86,
    "nationality": "Ecuador",
    "careerProfileId": "willian_pacho"
  },
  {
    "historicalPlayerId": "nuno_mendes_paris_saint_germain_2024_25",
    "name": "Nuno Mendes",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "LB"
    ],
    "ovr": 90,
    "nationality": "Portugal",
    "careerProfileId": "nuno_mendes"
  },
  {
    "historicalPlayerId": "vitinha_paris_saint_germain_2024_25",
    "name": "Vitinha",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "CM",
      "CDM"
    ],
    "ovr": 92,
    "nationality": "Portugal",
    "careerProfileId": "vitinha"
  },
  {
    "historicalPlayerId": "joao_neves_paris_saint_germain_2024_25",
    "name": "João Neves",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "CM"
    ],
    "ovr": 88,
    "nationality": "Portugal",
    "careerProfileId": "joao_neves"
  },
  {
    "historicalPlayerId": "fabian_ruiz_paris_saint_germain_2024_25",
    "name": "Fabián Ruiz",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "CM"
    ],
    "ovr": 87,
    "nationality": "Spain",
    "careerProfileId": "fabian_ruiz"
  },
  {
    "historicalPlayerId": "desire_doue_paris_saint_germain_2024_25",
    "name": "Désiré Doué",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "RW",
      "LW"
    ],
    "ovr": 89,
    "nationality": "France",
    "careerProfileId": "desire_doue"
  },
  {
    "historicalPlayerId": "ousmane_dembele_paris_saint_germain_2024_25",
    "name": "Ousmane Dembélé",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "RW",
      "ST"
    ],
    "ovr": 93,
    "nationality": "France",
    "careerProfileId": "ousmane_dembele"
  },
  {
    "historicalPlayerId": "khvicha_kvaratskhelia_paris_saint_germain_2024_25",
    "name": "Khvicha Kvaratskhelia",
    "team": "Paris Saint-Germain",
    "season": "2024/25",
    "positions": [
      "LW"
    ],
    "ovr": 90,
    "nationality": "Georgia",
    "careerProfileId": "khvicha_kvaratskhelia"
  },
  {
    "historicalPlayerId": "andre_onana_ajax_2018_19",
    "name": "André Onana",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "GK"
    ],
    "ovr": 84,
    "nationality": "Cameroon",
    "careerProfileId": "andre_onana"
  },
  {
    "historicalPlayerId": "noussair_mazraoui_ajax_2018_19",
    "name": "Noussair Mazraoui",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "RB"
    ],
    "ovr": 82,
    "nationality": "Morocco",
    "careerProfileId": "noussair_mazraoui"
  },
  {
    "historicalPlayerId": "matthijs_de_ligt_ajax_2018_19",
    "name": "Matthijs de Ligt",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "CB"
    ],
    "ovr": 88,
    "nationality": "Netherlands",
    "careerProfileId": "matthijs_de_ligt"
  },
  {
    "historicalPlayerId": "daley_blind_ajax_2018_19",
    "name": "Daley Blind",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "CB",
      "LB"
    ],
    "ovr": 86,
    "nationality": "Netherlands",
    "careerProfileId": "daley_blind"
  },
  {
    "historicalPlayerId": "nicolas_tagliafico_ajax_2018_19",
    "name": "Nicolás Tagliafico",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "LB"
    ],
    "ovr": 85,
    "nationality": "Argentina",
    "careerProfileId": "nicolas_tagliafico"
  },
  {
    "historicalPlayerId": "lasse_schone_ajax_2018_19",
    "name": "Lasse Schöne",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "CDM",
      "CM"
    ],
    "ovr": 82,
    "nationality": "Denmark",
    "careerProfileId": "lasse_schone"
  },
  {
    "historicalPlayerId": "frenkie_de_jong_ajax_2018_19",
    "name": "Frenkie de Jong",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "CM"
    ],
    "ovr": 90,
    "nationality": "Netherlands",
    "careerProfileId": "frenkie_de_jong"
  },
  {
    "historicalPlayerId": "donny_van_de_beek_ajax_2018_19",
    "name": "Donny van de Beek",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "CM",
      "CAM"
    ],
    "ovr": 86,
    "nationality": "Netherlands",
    "careerProfileId": "donny_van_de_beek"
  },
  {
    "historicalPlayerId": "hakim_ziyech_ajax_2018_19",
    "name": "Hakim Ziyech",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "RW"
    ],
    "ovr": 89,
    "nationality": "Morocco",
    "careerProfileId": "hakim_ziyech"
  },
  {
    "historicalPlayerId": "dusan_tadic_ajax_2018_19",
    "name": "Dušan Tadić",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "ST",
      "LW"
    ],
    "ovr": 90,
    "nationality": "Serbia",
    "careerProfileId": "dusan_tadic"
  },
  {
    "historicalPlayerId": "david_neres_ajax_2018_19",
    "name": "David Neres",
    "team": "Ajax",
    "season": "2018/19",
    "positions": [
      "LW",
      "RW"
    ],
    "ovr": 84,
    "nationality": "Brazil",
    "careerProfileId": "david_neres"
  },
  {
    "historicalPlayerId": "hugo_lloris_tottenham_hotspur_2018_19",
    "name": "Hugo Lloris",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "GK"
    ],
    "ovr": 87,
    "nationality": "France",
    "careerProfileId": "hugo_lloris"
  },
  {
    "historicalPlayerId": "kieran_trippier_tottenham_hotspur_2018_19",
    "name": "Kieran Trippier",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "RB"
    ],
    "ovr": 83,
    "nationality": "England",
    "careerProfileId": "kieran_trippier"
  },
  {
    "historicalPlayerId": "toby_alderweireld_tottenham_hotspur_2018_19",
    "name": "Toby Alderweireld",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "CB"
    ],
    "ovr": 88,
    "nationality": "Belgium",
    "careerProfileId": "toby_alderweireld"
  },
  {
    "historicalPlayerId": "jan_vertonghen_tottenham_hotspur_2018_19",
    "name": "Jan Vertonghen",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "CB"
    ],
    "ovr": 88,
    "nationality": "Belgium",
    "careerProfileId": "jan_vertonghen"
  },
  {
    "historicalPlayerId": "danny_rose_tottenham_hotspur_2018_19",
    "name": "Danny Rose",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "LB"
    ],
    "ovr": 82,
    "nationality": "England",
    "careerProfileId": "danny_rose"
  },
  {
    "historicalPlayerId": "harry_winks_tottenham_hotspur_2018_19",
    "name": "Harry Winks",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "CDM",
      "CM"
    ],
    "ovr": 80,
    "nationality": "England",
    "careerProfileId": "harry_winks"
  },
  {
    "historicalPlayerId": "moussa_sissoko_tottenham_hotspur_2018_19",
    "name": "Moussa Sissoko",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "CM"
    ],
    "ovr": 83,
    "nationality": "France",
    "careerProfileId": "moussa_sissoko"
  },
  {
    "historicalPlayerId": "christian_eriksen_tottenham_hotspur_2018_19",
    "name": "Christian Eriksen",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "CM",
      "RW"
    ],
    "ovr": 90,
    "nationality": "Denmark",
    "careerProfileId": "christian_eriksen"
  },
  {
    "historicalPlayerId": "lucas_moura_tottenham_hotspur_2018_19",
    "name": "Lucas Moura",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "RW"
    ],
    "ovr": 85,
    "nationality": "Brazil",
    "careerProfileId": "lucas_moura"
  },
  {
    "historicalPlayerId": "harry_kane_tottenham_hotspur_2018_19",
    "name": "Harry Kane",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "ST"
    ],
    "ovr": 91,
    "nationality": "England",
    "careerProfileId": "harry_kane"
  },
  {
    "historicalPlayerId": "son_heung_min_tottenham_hotspur_2018_19",
    "name": "Son Heung-min",
    "team": "Tottenham Hotspur",
    "season": "2018/19",
    "positions": [
      "LW",
      "ST"
    ],
    "ovr": 90,
    "nationality": "South Korea",
    "careerProfileId": "son_heung_min"
  },
  {
    "historicalPlayerId": "danijel_subasic_monaco_2016_17",
    "name": "Danijel Subašić",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "GK"
    ],
    "ovr": 84,
    "nationality": "Croatia",
    "careerProfileId": "danijel_subasic"
  },
  {
    "historicalPlayerId": "djibril_sidibe_monaco_2016_17",
    "name": "Djibril Sidibé",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "RB"
    ],
    "ovr": 83,
    "nationality": "France",
    "careerProfileId": "djibril_sidibe"
  },
  {
    "historicalPlayerId": "kamil_glik_monaco_2016_17",
    "name": "Kamil Glik",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "CB"
    ],
    "ovr": 85,
    "nationality": "Poland",
    "careerProfileId": "kamil_glik"
  },
  {
    "historicalPlayerId": "jemerson_monaco_2016_17",
    "name": "Jemerson",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "CB"
    ],
    "ovr": 82,
    "nationality": "Brazil",
    "careerProfileId": "jemerson"
  },
  {
    "historicalPlayerId": "benjamin_mendy_monaco_2016_17",
    "name": "Benjamin Mendy",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "LB"
    ],
    "ovr": 84,
    "nationality": "France",
    "careerProfileId": "benjamin_mendy"
  },
  {
    "historicalPlayerId": "fabinho_monaco_2016_17",
    "name": "Fabinho",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "CDM"
    ],
    "ovr": 88,
    "nationality": "Brazil",
    "careerProfileId": "fabinho"
  },
  {
    "historicalPlayerId": "tiemoue_bakayoko_monaco_2016_17",
    "name": "Tiémoué Bakayoko",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "CM",
      "CDM"
    ],
    "ovr": 84,
    "nationality": "France",
    "careerProfileId": "tiemoue_bakayoko"
  },
  {
    "historicalPlayerId": "bernardo_silva_monaco_2016_17",
    "name": "Bernardo Silva",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "CM",
      "RW"
    ],
    "ovr": 89,
    "nationality": "Portugal",
    "careerProfileId": "bernardo_silva"
  },
  {
    "historicalPlayerId": "thomas_lemar_monaco_2016_17",
    "name": "Thomas Lemar",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "LW"
    ],
    "ovr": 87,
    "nationality": "France",
    "careerProfileId": "thomas_lemar"
  },
  {
    "historicalPlayerId": "radamel_falcao_monaco_2016_17",
    "name": "Radamel Falcao",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "ST"
    ],
    "ovr": 90,
    "nationality": "Colombia",
    "careerProfileId": "radamel_falcao"
  },
  {
    "historicalPlayerId": "kylian_mbappe_monaco_2016_17",
    "name": "Kylian Mbappé",
    "team": "Monaco",
    "season": "2016/17",
    "positions": [
      "RW",
      "ST"
    ],
    "ovr": 88,
    "nationality": "France",
    "careerProfileId": "kylian_mbappe"
  },
  {
    "historicalPlayerId": "alisson_roma_2017_18",
    "name": "Alisson",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "GK"
    ],
    "ovr": 89,
    "nationality": "Brazil",
    "careerProfileId": "alisson"
  },
  {
    "historicalPlayerId": "alessandro_florenzi_roma_2017_18",
    "name": "Alessandro Florenzi",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "RB"
    ],
    "ovr": 83,
    "nationality": "Italy",
    "careerProfileId": "alessandro_florenzi"
  },
  {
    "historicalPlayerId": "kostas_manolas_roma_2017_18",
    "name": "Kostas Manolas",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "CB"
    ],
    "ovr": 87,
    "nationality": "Greece",
    "careerProfileId": "kostas_manolas"
  },
  {
    "historicalPlayerId": "federico_fazio_roma_2017_18",
    "name": "Federico Fazio",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "CB"
    ],
    "ovr": 83,
    "nationality": "Argentina",
    "careerProfileId": "federico_fazio"
  },
  {
    "historicalPlayerId": "aleksandar_kolarov_roma_2017_18",
    "name": "Aleksandar Kolarov",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "LB"
    ],
    "ovr": 86,
    "nationality": "Serbia",
    "careerProfileId": "aleksandar_kolarov"
  },
  {
    "historicalPlayerId": "daniele_de_rossi_roma_2017_18",
    "name": "Daniele De Rossi",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "CDM"
    ],
    "ovr": 85,
    "nationality": "Italy",
    "careerProfileId": "daniele_de_rossi"
  },
  {
    "historicalPlayerId": "kevin_strootman_roma_2017_18",
    "name": "Kevin Strootman",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "CM"
    ],
    "ovr": 83,
    "nationality": "Netherlands",
    "careerProfileId": "kevin_strootman"
  },
  {
    "historicalPlayerId": "radja_nainggolan_roma_2017_18",
    "name": "Radja Nainggolan",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "CM",
      "CAM"
    ],
    "ovr": 88,
    "nationality": "Belgium",
    "careerProfileId": "radja_nainggolan"
  },
  {
    "historicalPlayerId": "cengiz_under_roma_2017_18",
    "name": "Cengiz Ünder",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "RW"
    ],
    "ovr": 81,
    "nationality": "Turkey",
    "careerProfileId": "cengiz_under"
  },
  {
    "historicalPlayerId": "edin_dzeko_roma_2017_18",
    "name": "Edin Džeko",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "ST"
    ],
    "ovr": 90,
    "nationality": "Bosnia and Herzegovina",
    "careerProfileId": "edin_dzeko"
  },
  {
    "historicalPlayerId": "diego_perotti_roma_2017_18",
    "name": "Diego Perotti",
    "team": "Roma",
    "season": "2017/18",
    "positions": [
      "LW"
    ],
    "ovr": 83,
    "nationality": "Argentina",
    "careerProfileId": "diego_perotti"
  },
  {
    "historicalPlayerId": "alex_meret_napoli_2022_23",
    "name": "Alex Meret",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "GK"
    ],
    "ovr": 84,
    "nationality": "Italy",
    "careerProfileId": "alex_meret"
  },
  {
    "historicalPlayerId": "giovanni_di_lorenzo_napoli_2022_23",
    "name": "Giovanni Di Lorenzo",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "RB"
    ],
    "ovr": 87,
    "nationality": "Italy",
    "careerProfileId": "giovanni_di_lorenzo"
  },
  {
    "historicalPlayerId": "amir_rrahmani_napoli_2022_23",
    "name": "Amir Rrahmani",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "CB"
    ],
    "ovr": 84,
    "nationality": "Kosovo",
    "careerProfileId": "amir_rrahmani"
  },
  {
    "historicalPlayerId": "kim_min_jae_napoli_2022_23",
    "name": "Kim Min-jae",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "CB"
    ],
    "ovr": 89,
    "nationality": "South Korea",
    "careerProfileId": "kim_min_jae"
  },
  {
    "historicalPlayerId": "mario_rui_napoli_2022_23",
    "name": "Mário Rui",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "LB"
    ],
    "ovr": 82,
    "nationality": "Portugal",
    "careerProfileId": "mario_rui"
  },
  {
    "historicalPlayerId": "stanislav_lobotka_napoli_2022_23",
    "name": "Stanislav Lobotka",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "CDM"
    ],
    "ovr": 88,
    "nationality": "Slovakia",
    "careerProfileId": "stanislav_lobotka"
  },
  {
    "historicalPlayerId": "andre_frank_zambo_anguissa_napoli_2022_23",
    "name": "André-Frank Zambo Anguissa",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "CM",
      "CDM"
    ],
    "ovr": 86,
    "nationality": "Cameroon",
    "careerProfileId": "andre_frank_zambo_anguissa"
  },
  {
    "historicalPlayerId": "piotr_zielinski_napoli_2022_23",
    "name": "Piotr Zieliński",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "CM"
    ],
    "ovr": 86,
    "nationality": "Poland",
    "careerProfileId": "piotr_zielinski"
  },
  {
    "historicalPlayerId": "matteo_politano_napoli_2022_23",
    "name": "Matteo Politano",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "RW"
    ],
    "ovr": 83,
    "nationality": "Italy",
    "careerProfileId": "matteo_politano"
  },
  {
    "historicalPlayerId": "victor_osimhen_napoli_2022_23",
    "name": "Victor Osimhen",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "ST"
    ],
    "ovr": 89,
    "nationality": "Nigeria",
    "careerProfileId": "victor_osimhen"
  },
  {
    "historicalPlayerId": "khvicha_kvaratskhelia_napoli_2022_23",
    "name": "Khvicha Kvaratskhelia",
    "team": "Napoli",
    "season": "2022/23",
    "positions": [
      "LW"
    ],
    "ovr": 90,
    "nationality": "Georgia",
    "careerProfileId": "khvicha_kvaratskhelia"
  },
  {
    "historicalPlayerId": "manuel_neuer_schalke_04_2010_11",
    "name": "Manuel Neuer",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "GK"
    ],
    "ovr": 91,
    "nationality": "Germany",
    "careerProfileId": "manuel_neuer"
  },
  {
    "historicalPlayerId": "atsuto_uchida_schalke_04_2010_11",
    "name": "Atsuto Uchida",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "RB"
    ],
    "ovr": 81,
    "nationality": "Japan",
    "careerProfileId": "atsuto_uchida"
  },
  {
    "historicalPlayerId": "benedikt_howedes_schalke_04_2010_11",
    "name": "Benedikt Höwedes",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "CB"
    ],
    "ovr": 84,
    "nationality": "Germany",
    "careerProfileId": "benedikt_howedes"
  },
  {
    "historicalPlayerId": "christoph_metzelder_schalke_04_2010_11",
    "name": "Christoph Metzelder",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "CB"
    ],
    "ovr": 80,
    "nationality": "Germany",
    "careerProfileId": "christoph_metzelder"
  },
  {
    "historicalPlayerId": "hans_sarpei_schalke_04_2010_11",
    "name": "Hans Sarpei",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "LB"
    ],
    "ovr": 77,
    "nationality": "Ghana",
    "careerProfileId": "hans_sarpei"
  },
  {
    "historicalPlayerId": "joel_matip_schalke_04_2010_11",
    "name": "Joël Matip",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "CDM",
      "CB"
    ],
    "ovr": 81,
    "nationality": "Cameroon",
    "careerProfileId": "joel_matip"
  },
  {
    "historicalPlayerId": "jose_manuel_jurado_schalke_04_2010_11",
    "name": "José Manuel Jurado",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "CM",
      "CAM"
    ],
    "ovr": 81,
    "nationality": "Spain",
    "careerProfileId": "jose_manuel_jurado"
  },
  {
    "historicalPlayerId": "julian_draxler_schalke_04_2010_11",
    "name": "Julian Draxler",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "CM",
      "LW"
    ],
    "ovr": 77,
    "nationality": "Germany",
    "careerProfileId": "julian_draxler"
  },
  {
    "historicalPlayerId": "jefferson_farfan_schalke_04_2010_11",
    "name": "Jefferson Farfán",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "RW"
    ],
    "ovr": 85,
    "nationality": "Peru",
    "careerProfileId": "jefferson_farfan"
  },
  {
    "historicalPlayerId": "raul_schalke_04_2010_11",
    "name": "Raúl",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "ST"
    ],
    "ovr": 89,
    "nationality": "Spain",
    "careerProfileId": "raul"
  },
  {
    "historicalPlayerId": "edu_schalke_04_2010_11",
    "name": "Edu",
    "team": "Schalke 04",
    "season": "2010/11",
    "positions": [
      "LW",
      "ST"
    ],
    "ovr": 79,
    "nationality": "Brazil",
    "careerProfileId": "edu"
  }
] as UclHistoricalPlayer[];

export const UCL_CAREER_PROFILES: UclCareerProfile[] = [
  {
    "careerProfileId": "marc_andre_ter_stegen",
    "name": "Marc-André ter Stegen",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "borussia_monchengladbach",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "dani_alves",
    "name": "Dani Alves",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "sevilla",
      "barcelona",
      "juventus",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "gerard_pique",
    "name": "Gerard Piqué",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "manchester_united",
      "real_zaragoza",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "javier_mascherano",
    "name": "Javier Mascherano",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "liverpool",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "jordi_alba",
    "name": "Jordi Alba",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "valencia",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "sergio_busquets",
    "name": "Sergio Busquets",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "barcelona"
    ]
  },
  {
    "careerProfileId": "ivan_rakitic",
    "name": "Ivan Rakitić",
    "nationality": "Croatia",
    "europeanTopFlightClubIds": [
      "basel",
      "schalke_04",
      "sevilla",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "andres_iniesta",
    "name": "Andrés Iniesta",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "barcelona"
    ]
  },
  {
    "careerProfileId": "lionel_messi",
    "name": "Lionel Messi",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "barcelona",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "luis_suarez",
    "name": "Luis Suárez",
    "nationality": "Uruguay",
    "europeanTopFlightClubIds": [
      "groningen",
      "ajax",
      "liverpool",
      "barcelona",
      "atletico_madrid"
    ]
  },
  {
    "careerProfileId": "neymar",
    "name": "Neymar",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "barcelona",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "keylor_navas",
    "name": "Keylor Navas",
    "nationality": "Costa Rica",
    "europeanTopFlightClubIds": [
      "levante",
      "real_madrid",
      "paris_saint_germain",
      "nottingham_forest"
    ]
  },
  {
    "careerProfileId": "dani_carvajal",
    "name": "Dani Carvajal",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "bayer_leverkusen",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "sergio_ramos",
    "name": "Sergio Ramos",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "sevilla",
      "real_madrid",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "raphael_varane",
    "name": "Raphaël Varane",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "lens",
      "real_madrid",
      "manchester_united",
      "como"
    ]
  },
  {
    "careerProfileId": "marcelo",
    "name": "Marcelo",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "casemiro",
    "name": "Casemiro",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "real_madrid",
      "porto",
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "luka_modric",
    "name": "Luka Modrić",
    "nationality": "Croatia",
    "europeanTopFlightClubIds": [
      "dinamo_zagreb",
      "tottenham_hotspur",
      "real_madrid",
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "toni_kroos",
    "name": "Toni Kroos",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "bayern_munich",
      "bayer_leverkusen",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "gareth_bale",
    "name": "Gareth Bale",
    "nationality": "Wales",
    "europeanTopFlightClubIds": [
      "southampton",
      "tottenham_hotspur",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "karim_benzema",
    "name": "Karim Benzema",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "lyon",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "cristiano_ronaldo",
    "name": "Cristiano Ronaldo",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "sporting_cp",
      "manchester_united",
      "real_madrid",
      "juventus"
    ]
  },
  {
    "careerProfileId": "manuel_neuer",
    "name": "Manuel Neuer",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "schalke_04",
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "philipp_lahm",
    "name": "Philipp Lahm",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "stuttgart",
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "jerome_boateng",
    "name": "Jérôme Boateng",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "hertha_bsc",
      "hamburg",
      "manchester_city",
      "bayern_munich",
      "lyon"
    ]
  },
  {
    "careerProfileId": "dante",
    "name": "Dante",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "lille",
      "charleroi",
      "standard_liege",
      "borussia_monchengladbach",
      "bayern_munich",
      "wolfsburg",
      "nice"
    ]
  },
  {
    "careerProfileId": "david_alaba",
    "name": "David Alaba",
    "nationality": "Austria",
    "europeanTopFlightClubIds": [
      "bayern_munich",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "javi_martinez",
    "name": "Javi Martínez",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "athletic_club",
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "bastian_schweinsteiger",
    "name": "Bastian Schweinsteiger",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "bayern_munich",
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "thomas_muller",
    "name": "Thomas Müller",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "arjen_robben",
    "name": "Arjen Robben",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "groningen",
      "psv",
      "chelsea",
      "real_madrid",
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "mario_mandzukic",
    "name": "Mario Mandžukić",
    "nationality": "Croatia",
    "europeanTopFlightClubIds": [
      "dinamo_zagreb",
      "wolfsburg",
      "bayern_munich",
      "atletico_madrid",
      "juventus"
    ]
  },
  {
    "careerProfileId": "franck_ribery",
    "name": "Franck Ribéry",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "metz",
      "galatasaray",
      "marseille",
      "bayern_munich",
      "fiorentina",
      "salernitana"
    ]
  },
  {
    "careerProfileId": "roman_weidenfeller",
    "name": "Roman Weidenfeller",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "kaiserslautern",
      "borussia_dortmund"
    ]
  },
  {
    "careerProfileId": "ukasz_piszczek",
    "name": "Łukasz Piszczek",
    "nationality": "Poland",
    "europeanTopFlightClubIds": [
      "hertha_bsc",
      "borussia_dortmund"
    ]
  },
  {
    "careerProfileId": "neven_subotic",
    "name": "Neven Subotić",
    "nationality": "Serbia",
    "europeanTopFlightClubIds": [
      "mainz_05",
      "borussia_dortmund",
      "koln",
      "union_berlin"
    ]
  },
  {
    "careerProfileId": "mats_hummels",
    "name": "Mats Hummels",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "bayern_munich",
      "borussia_dortmund",
      "roma"
    ]
  },
  {
    "careerProfileId": "marcel_schmelzer",
    "name": "Marcel Schmelzer",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "borussia_dortmund"
    ]
  },
  {
    "careerProfileId": "sven_bender",
    "name": "Sven Bender",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "borussia_dortmund",
      "bayer_leverkusen"
    ]
  },
  {
    "careerProfileId": "ilkay_gundogan",
    "name": "İlkay Gündoğan",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "nurnberg",
      "borussia_dortmund",
      "manchester_city",
      "barcelona",
      "galatasaray"
    ]
  },
  {
    "careerProfileId": "mario_gotze",
    "name": "Mario Götze",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "borussia_dortmund",
      "bayern_munich",
      "psv",
      "eintracht_frankfurt"
    ]
  },
  {
    "careerProfileId": "jakub_baszczykowski",
    "name": "Jakub Błaszczykowski",
    "nationality": "Poland",
    "europeanTopFlightClubIds": [
      "wisa_krakow",
      "borussia_dortmund",
      "fiorentina",
      "wolfsburg"
    ]
  },
  {
    "careerProfileId": "robert_lewandowski",
    "name": "Robert Lewandowski",
    "nationality": "Poland",
    "europeanTopFlightClubIds": [
      "lech_poznan",
      "borussia_dortmund",
      "bayern_munich",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "marco_reus",
    "name": "Marco Reus",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "borussia_monchengladbach",
      "borussia_dortmund"
    ]
  },
  {
    "careerProfileId": "edwin_van_der_sar",
    "name": "Edwin van der Sar",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "ajax",
      "juventus",
      "fulham",
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "wes_brown",
    "name": "Wes Brown",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "manchester_united",
      "sunderland"
    ]
  },
  {
    "careerProfileId": "rio_ferdinand",
    "name": "Rio Ferdinand",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "west_ham_united",
      "leeds_united",
      "manchester_united",
      "queens_park_rangers"
    ]
  },
  {
    "careerProfileId": "nemanja_vidic",
    "name": "Nemanja Vidić",
    "nationality": "Serbia",
    "europeanTopFlightClubIds": [
      "red_star_belgrade",
      "spartak_moscow",
      "manchester_united",
      "inter"
    ]
  },
  {
    "careerProfileId": "patrice_evra",
    "name": "Patrice Evra",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "monaco",
      "manchester_united",
      "juventus",
      "marseille",
      "west_ham_united"
    ]
  },
  {
    "careerProfileId": "michael_carrick",
    "name": "Michael Carrick",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "west_ham_united",
      "tottenham_hotspur",
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "paul_scholes",
    "name": "Paul Scholes",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "owen_hargreaves",
    "name": "Owen Hargreaves",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "bayern_munich",
      "manchester_united",
      "manchester_city"
    ]
  },
  {
    "careerProfileId": "wayne_rooney",
    "name": "Wayne Rooney",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "everton",
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "carlos_tevez",
    "name": "Carlos Tévez",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "west_ham_united",
      "manchester_united",
      "manchester_city",
      "juventus"
    ]
  },
  {
    "careerProfileId": "petr_cech",
    "name": "Petr Čech",
    "nationality": "Czech Republic",
    "europeanTopFlightClubIds": [
      "sparta_prague",
      "rennes",
      "chelsea",
      "arsenal"
    ]
  },
  {
    "careerProfileId": "jose_bosingwa",
    "name": "José Bosingwa",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "boavista",
      "porto",
      "chelsea",
      "queens_park_rangers"
    ]
  },
  {
    "careerProfileId": "gary_cahill",
    "name": "Gary Cahill",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "aston_villa",
      "bolton_wanderers",
      "chelsea",
      "crystal_palace"
    ]
  },
  {
    "careerProfileId": "david_luiz",
    "name": "David Luiz",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "benfica",
      "chelsea",
      "paris_saint_germain",
      "arsenal"
    ]
  },
  {
    "careerProfileId": "ashley_cole",
    "name": "Ashley Cole",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "arsenal",
      "chelsea"
    ]
  },
  {
    "careerProfileId": "john_obi_mikel",
    "name": "John Obi Mikel",
    "nationality": "Nigeria",
    "europeanTopFlightClubIds": [
      "lyn",
      "chelsea"
    ]
  },
  {
    "careerProfileId": "frank_lampard",
    "name": "Frank Lampard",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "west_ham_united",
      "chelsea",
      "manchester_city"
    ]
  },
  {
    "careerProfileId": "juan_mata",
    "name": "Juan Mata",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "valencia",
      "chelsea",
      "manchester_united",
      "galatasaray"
    ]
  },
  {
    "careerProfileId": "salomon_kalou",
    "name": "Salomon Kalou",
    "nationality": "Ivory Coast",
    "europeanTopFlightClubIds": [
      "feyenoord",
      "chelsea",
      "lille",
      "hertha_bsc"
    ]
  },
  {
    "careerProfileId": "didier_drogba",
    "name": "Didier Drogba",
    "nationality": "Ivory Coast",
    "europeanTopFlightClubIds": [
      "guingamp",
      "marseille",
      "chelsea",
      "galatasaray"
    ]
  },
  {
    "careerProfileId": "ryan_bertrand",
    "name": "Ryan Bertrand",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "chelsea",
      "southampton",
      "leicester_city"
    ]
  },
  {
    "careerProfileId": "alisson",
    "name": "Alisson",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "roma",
      "liverpool"
    ]
  },
  {
    "careerProfileId": "trent_alexander_arnold",
    "name": "Trent Alexander-Arnold",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "liverpool",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "joel_matip",
    "name": "Joël Matip",
    "nationality": "Cameroon",
    "europeanTopFlightClubIds": [
      "schalke_04",
      "liverpool"
    ]
  },
  {
    "careerProfileId": "virgil_van_dijk",
    "name": "Virgil van Dijk",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "groningen",
      "celtic",
      "southampton",
      "liverpool"
    ]
  },
  {
    "careerProfileId": "andrew_robertson",
    "name": "Andrew Robertson",
    "nationality": "Scotland",
    "europeanTopFlightClubIds": [
      "dundee_united",
      "hull_city",
      "liverpool",
      "tottenham_hotspur"
    ]
  },
  {
    "careerProfileId": "fabinho",
    "name": "Fabinho",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "monaco",
      "liverpool"
    ]
  },
  {
    "careerProfileId": "jordan_henderson",
    "name": "Jordan Henderson",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "sunderland",
      "liverpool"
    ]
  },
  {
    "careerProfileId": "georginio_wijnaldum",
    "name": "Georginio Wijnaldum",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "feyenoord",
      "psv",
      "newcastle_united",
      "liverpool",
      "paris_saint_germain",
      "roma"
    ]
  },
  {
    "careerProfileId": "mohamed_salah",
    "name": "Mohamed Salah",
    "nationality": "Egypt",
    "europeanTopFlightClubIds": [
      "basel",
      "chelsea",
      "fiorentina",
      "roma",
      "liverpool",
      "trabzonspor"
    ]
  },
  {
    "careerProfileId": "roberto_firmino",
    "name": "Roberto Firmino",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "hoffenheim",
      "liverpool"
    ]
  },
  {
    "careerProfileId": "sadio_mane",
    "name": "Sadio Mané",
    "nationality": "Senegal",
    "europeanTopFlightClubIds": [
      "metz",
      "red_bull_salzburg",
      "southampton",
      "liverpool",
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "ederson",
    "name": "Ederson",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "rio_ave",
      "benfica",
      "manchester_city",
      "fenerbahce"
    ]
  },
  {
    "careerProfileId": "kyle_walker",
    "name": "Kyle Walker",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "tottenham_hotspur",
      "manchester_city",
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "ruben_dias",
    "name": "Rúben Dias",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "benfica",
      "manchester_city"
    ]
  },
  {
    "careerProfileId": "manuel_akanji",
    "name": "Manuel Akanji",
    "nationality": "Switzerland",
    "europeanTopFlightClubIds": [
      "basel",
      "borussia_dortmund",
      "manchester_city",
      "inter"
    ]
  },
  {
    "careerProfileId": "nathan_ake",
    "name": "Nathan Aké",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "chelsea",
      "watford",
      "bournemouth",
      "manchester_city",
      "fenerbahce"
    ]
  },
  {
    "careerProfileId": "rodri",
    "name": "Rodri",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "villarreal",
      "atletico_madrid",
      "manchester_city",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "kevin_de_bruyne",
    "name": "Kevin De Bruyne",
    "nationality": "Belgium",
    "europeanTopFlightClubIds": [
      "genk",
      "chelsea",
      "werder_bremen",
      "wolfsburg",
      "manchester_city",
      "napoli"
    ]
  },
  {
    "careerProfileId": "bernardo_silva",
    "name": "Bernardo Silva",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "monaco",
      "manchester_city",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "erling_haaland",
    "name": "Erling Haaland",
    "nationality": "Norway",
    "europeanTopFlightClubIds": [
      "molde",
      "red_bull_salzburg",
      "borussia_dortmund",
      "manchester_city"
    ]
  },
  {
    "careerProfileId": "jack_grealish",
    "name": "Jack Grealish",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "aston_villa",
      "manchester_city",
      "everton"
    ]
  },
  {
    "careerProfileId": "julio_cesar",
    "name": "Júlio César",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "inter",
      "queens_park_rangers",
      "benfica"
    ]
  },
  {
    "careerProfileId": "maicon",
    "name": "Maicon",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "monaco",
      "inter",
      "manchester_city",
      "roma"
    ]
  },
  {
    "careerProfileId": "lucio",
    "name": "Lúcio",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "bayer_leverkusen",
      "bayern_munich",
      "inter",
      "juventus"
    ]
  },
  {
    "careerProfileId": "walter_samuel",
    "name": "Walter Samuel",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "roma",
      "real_madrid",
      "inter",
      "basel"
    ]
  },
  {
    "careerProfileId": "cristian_chivu",
    "name": "Cristian Chivu",
    "nationality": "Romania",
    "europeanTopFlightClubIds": [
      "ajax",
      "roma",
      "inter"
    ]
  },
  {
    "careerProfileId": "esteban_cambiasso",
    "name": "Esteban Cambiasso",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "real_madrid",
      "inter",
      "leicester_city"
    ]
  },
  {
    "careerProfileId": "javier_zanetti",
    "name": "Javier Zanetti",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "inter"
    ]
  },
  {
    "careerProfileId": "wesley_sneijder",
    "name": "Wesley Sneijder",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "ajax",
      "real_madrid",
      "inter",
      "galatasaray",
      "nice"
    ]
  },
  {
    "careerProfileId": "samuel_eto_o",
    "name": "Samuel Eto'o",
    "nationality": "Cameroon",
    "europeanTopFlightClubIds": [
      "real_madrid",
      "mallorca",
      "barcelona",
      "inter",
      "anzhi_makhachkala",
      "chelsea",
      "everton",
      "sampdoria",
      "antalyaspor",
      "konyaspor"
    ]
  },
  {
    "careerProfileId": "diego_milito",
    "name": "Diego Milito",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "real_zaragoza",
      "genoa",
      "inter"
    ]
  },
  {
    "careerProfileId": "goran_pandev",
    "name": "Goran Pandev",
    "nationality": "North Macedonia",
    "europeanTopFlightClubIds": [
      "lazio",
      "inter",
      "napoli",
      "genoa"
    ]
  },
  {
    "careerProfileId": "dida",
    "name": "Dida",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "massimo_oddo",
    "name": "Massimo Oddo",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "verona",
      "lazio",
      "ac_milan",
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "alessandro_nesta",
    "name": "Alessandro Nesta",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "lazio",
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "paolo_maldini",
    "name": "Paolo Maldini",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "marek_jankulovski",
    "name": "Marek Jankulovski",
    "nationality": "Czech Republic",
    "europeanTopFlightClubIds": [
      "napoli",
      "udinese",
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "gennaro_gattuso",
    "name": "Gennaro Gattuso",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "rangers",
      "salernitana",
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "andrea_pirlo",
    "name": "Andrea Pirlo",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "brescia",
      "inter",
      "ac_milan",
      "juventus"
    ]
  },
  {
    "careerProfileId": "clarence_seedorf",
    "name": "Clarence Seedorf",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "ajax",
      "sampdoria",
      "real_madrid",
      "inter",
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "kaka",
    "name": "Kaká",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "ac_milan",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "filippo_inzaghi",
    "name": "Filippo Inzaghi",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "parma",
      "atalanta",
      "juventus",
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "massimo_ambrosini",
    "name": "Massimo Ambrosini",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "ac_milan",
      "fiorentina"
    ]
  },
  {
    "careerProfileId": "gianluigi_buffon",
    "name": "Gianluigi Buffon",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "parma",
      "juventus",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "stephan_lichtsteiner",
    "name": "Stephan Lichtsteiner",
    "nationality": "Switzerland",
    "europeanTopFlightClubIds": [
      "grasshopper",
      "lille",
      "lazio",
      "juventus",
      "arsenal",
      "augsburg"
    ]
  },
  {
    "careerProfileId": "andrea_barzagli",
    "name": "Andrea Barzagli",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "chievo",
      "palermo",
      "wolfsburg",
      "juventus"
    ]
  },
  {
    "careerProfileId": "leonardo_bonucci",
    "name": "Leonardo Bonucci",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "inter",
      "bari",
      "juventus",
      "ac_milan",
      "union_berlin"
    ]
  },
  {
    "careerProfileId": "claudio_marchisio",
    "name": "Claudio Marchisio",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "juventus",
      "empoli"
    ]
  },
  {
    "careerProfileId": "arturo_vidal",
    "name": "Arturo Vidal",
    "nationality": "Chile",
    "europeanTopFlightClubIds": [
      "bayer_leverkusen",
      "juventus",
      "bayern_munich",
      "barcelona",
      "inter"
    ]
  },
  {
    "careerProfileId": "paul_pogba",
    "name": "Paul Pogba",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "manchester_united",
      "juventus"
    ]
  },
  {
    "careerProfileId": "alvaro_morata",
    "name": "Álvaro Morata",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "real_madrid",
      "juventus",
      "chelsea",
      "atletico_madrid",
      "ac_milan",
      "galatasaray",
      "como"
    ]
  },
  {
    "careerProfileId": "thibaut_courtois",
    "name": "Thibaut Courtois",
    "nationality": "Belgium",
    "europeanTopFlightClubIds": [
      "genk",
      "atletico_madrid",
      "chelsea",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "juanfran",
    "name": "Juanfran",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "real_madrid",
      "osasuna",
      "atletico_madrid"
    ]
  },
  {
    "careerProfileId": "diego_godin",
    "name": "Diego Godín",
    "nationality": "Uruguay",
    "europeanTopFlightClubIds": [
      "villarreal",
      "atletico_madrid",
      "inter",
      "cagliari"
    ]
  },
  {
    "careerProfileId": "miranda",
    "name": "Miranda",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "sochaux",
      "atletico_madrid",
      "inter"
    ]
  },
  {
    "careerProfileId": "filipe_luis",
    "name": "Filipe Luís",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "deportivo_la_coruna",
      "atletico_madrid",
      "chelsea"
    ]
  },
  {
    "careerProfileId": "gabi",
    "name": "Gabi",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "atletico_madrid",
      "real_zaragoza"
    ]
  },
  {
    "careerProfileId": "tiago",
    "name": "Tiago",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "benfica",
      "chelsea",
      "lyon",
      "juventus",
      "atletico_madrid"
    ]
  },
  {
    "careerProfileId": "koke",
    "name": "Koke",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "atletico_madrid"
    ]
  },
  {
    "careerProfileId": "raul_garcia",
    "name": "Raúl García",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "osasuna",
      "atletico_madrid",
      "athletic_club"
    ]
  },
  {
    "careerProfileId": "diego_costa",
    "name": "Diego Costa",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "braga",
      "celta_vigo",
      "albacete",
      "valladolid",
      "rayo_vallecano",
      "atletico_madrid",
      "chelsea"
    ]
  },
  {
    "careerProfileId": "david_villa",
    "name": "David Villa",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "real_zaragoza",
      "valencia",
      "barcelona",
      "atletico_madrid"
    ]
  },
  {
    "careerProfileId": "jens_lehmann",
    "name": "Jens Lehmann",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "schalke_04",
      "ac_milan",
      "borussia_dortmund",
      "arsenal",
      "stuttgart"
    ]
  },
  {
    "careerProfileId": "emmanuel_eboue",
    "name": "Emmanuel Eboué",
    "nationality": "Ivory Coast",
    "europeanTopFlightClubIds": [
      "beveren",
      "arsenal",
      "galatasaray"
    ]
  },
  {
    "careerProfileId": "kolo_toure",
    "name": "Kolo Touré",
    "nationality": "Ivory Coast",
    "europeanTopFlightClubIds": [
      "arsenal",
      "manchester_city",
      "liverpool",
      "celtic"
    ]
  },
  {
    "careerProfileId": "sol_campbell",
    "name": "Sol Campbell",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "tottenham_hotspur",
      "arsenal",
      "portsmouth",
      "newcastle_united"
    ]
  },
  {
    "careerProfileId": "gilberto_silva",
    "name": "Gilberto Silva",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "arsenal",
      "panathinaikos"
    ]
  },
  {
    "careerProfileId": "cesc_fabregas",
    "name": "Cesc Fàbregas",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "arsenal",
      "barcelona",
      "chelsea",
      "monaco"
    ]
  },
  {
    "careerProfileId": "alexander_hleb",
    "name": "Alexander Hleb",
    "nationality": "Belarus",
    "europeanTopFlightClubIds": [
      "stuttgart",
      "arsenal",
      "barcelona",
      "birmingham_city",
      "wolfsburg"
    ]
  },
  {
    "careerProfileId": "freddie_ljungberg",
    "name": "Freddie Ljungberg",
    "nationality": "Sweden",
    "europeanTopFlightClubIds": [
      "halmstad",
      "arsenal",
      "west_ham_united",
      "celtic"
    ]
  },
  {
    "careerProfileId": "thierry_henry",
    "name": "Thierry Henry",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "monaco",
      "juventus",
      "arsenal",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "robert_pires",
    "name": "Robert Pires",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "metz",
      "marseille",
      "arsenal",
      "villarreal",
      "aston_villa"
    ]
  },
  {
    "careerProfileId": "gianluigi_donnarumma",
    "name": "Gianluigi Donnarumma",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "ac_milan",
      "paris_saint_germain",
      "manchester_city"
    ]
  },
  {
    "careerProfileId": "achraf_hakimi",
    "name": "Achraf Hakimi",
    "nationality": "Morocco",
    "europeanTopFlightClubIds": [
      "real_madrid",
      "borussia_dortmund",
      "inter",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "marquinhos",
    "name": "Marquinhos",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "roma",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "willian_pacho",
    "name": "Willian Pacho",
    "nationality": "Ecuador",
    "europeanTopFlightClubIds": [
      "royal_antwerp",
      "eintracht_frankfurt",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "nuno_mendes",
    "name": "Nuno Mendes",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "sporting_cp",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "vitinha",
    "name": "Vitinha",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "porto",
      "wolverhampton_wanderers",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "joao_neves",
    "name": "João Neves",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "benfica",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "fabian_ruiz",
    "name": "Fabián Ruiz",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "real_betis",
      "napoli",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "desire_doue",
    "name": "Désiré Doué",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "rennes",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "ousmane_dembele",
    "name": "Ousmane Dembélé",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "rennes",
      "borussia_dortmund",
      "barcelona",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "khvicha_kvaratskhelia",
    "name": "Khvicha Kvaratskhelia",
    "nationality": "Georgia",
    "europeanTopFlightClubIds": [
      "lokomotiv_moscow",
      "rubin_kazan",
      "napoli",
      "paris_saint_germain"
    ]
  },
  {
    "careerProfileId": "andre_onana",
    "name": "André Onana",
    "nationality": "Cameroon",
    "europeanTopFlightClubIds": [
      "ajax",
      "inter",
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "noussair_mazraoui",
    "name": "Noussair Mazraoui",
    "nationality": "Morocco",
    "europeanTopFlightClubIds": [
      "ajax",
      "bayern_munich",
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "matthijs_de_ligt",
    "name": "Matthijs de Ligt",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "ajax",
      "juventus",
      "bayern_munich",
      "manchester_united"
    ]
  },
  {
    "careerProfileId": "daley_blind",
    "name": "Daley Blind",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "ajax",
      "manchester_united",
      "girona"
    ]
  },
  {
    "careerProfileId": "nicolas_tagliafico",
    "name": "Nicolás Tagliafico",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "ajax",
      "lyon"
    ]
  },
  {
    "careerProfileId": "lasse_schone",
    "name": "Lasse Schöne",
    "nationality": "Denmark",
    "europeanTopFlightClubIds": [
      "nec_nijmegen",
      "ajax",
      "genoa",
      "heerenveen"
    ]
  },
  {
    "careerProfileId": "frenkie_de_jong",
    "name": "Frenkie de Jong",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "ajax",
      "barcelona"
    ]
  },
  {
    "careerProfileId": "donny_van_de_beek",
    "name": "Donny van de Beek",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "ajax",
      "manchester_united",
      "everton",
      "eintracht_frankfurt",
      "girona"
    ]
  },
  {
    "careerProfileId": "hakim_ziyech",
    "name": "Hakim Ziyech",
    "nationality": "Morocco",
    "europeanTopFlightClubIds": [
      "heerenveen",
      "twente",
      "ajax",
      "chelsea",
      "galatasaray"
    ]
  },
  {
    "careerProfileId": "dusan_tadic",
    "name": "Dušan Tadić",
    "nationality": "Serbia",
    "europeanTopFlightClubIds": [
      "groningen",
      "twente",
      "southampton",
      "ajax",
      "fenerbahce"
    ]
  },
  {
    "careerProfileId": "david_neres",
    "name": "David Neres",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "ajax",
      "shakhtar_donetsk",
      "benfica",
      "napoli"
    ]
  },
  {
    "careerProfileId": "hugo_lloris",
    "name": "Hugo Lloris",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "nice",
      "lyon",
      "tottenham_hotspur"
    ]
  },
  {
    "careerProfileId": "kieran_trippier",
    "name": "Kieran Trippier",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "burnley",
      "tottenham_hotspur",
      "atletico_madrid",
      "newcastle_united"
    ]
  },
  {
    "careerProfileId": "toby_alderweireld",
    "name": "Toby Alderweireld",
    "nationality": "Belgium",
    "europeanTopFlightClubIds": [
      "ajax",
      "atletico_madrid",
      "southampton",
      "tottenham_hotspur"
    ]
  },
  {
    "careerProfileId": "jan_vertonghen",
    "name": "Jan Vertonghen",
    "nationality": "Belgium",
    "europeanTopFlightClubIds": [
      "ajax",
      "tottenham_hotspur",
      "benfica",
      "anderlecht"
    ]
  },
  {
    "careerProfileId": "danny_rose",
    "name": "Danny Rose",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "tottenham_hotspur",
      "newcastle_united",
      "watford"
    ]
  },
  {
    "careerProfileId": "harry_winks",
    "name": "Harry Winks",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "tottenham_hotspur",
      "sampdoria",
      "leicester_city"
    ]
  },
  {
    "careerProfileId": "moussa_sissoko",
    "name": "Moussa Sissoko",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "toulouse",
      "newcastle_united",
      "tottenham_hotspur",
      "watford",
      "nantes"
    ]
  },
  {
    "careerProfileId": "christian_eriksen",
    "name": "Christian Eriksen",
    "nationality": "Denmark",
    "europeanTopFlightClubIds": [
      "ajax",
      "tottenham_hotspur",
      "inter",
      "brentford",
      "manchester_united",
      "wolfsburg"
    ]
  },
  {
    "careerProfileId": "lucas_moura",
    "name": "Lucas Moura",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "paris_saint_germain",
      "tottenham_hotspur"
    ]
  },
  {
    "careerProfileId": "harry_kane",
    "name": "Harry Kane",
    "nationality": "England",
    "europeanTopFlightClubIds": [
      "tottenham_hotspur",
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "son_heung_min",
    "name": "Son Heung-min",
    "nationality": "South Korea",
    "europeanTopFlightClubIds": [
      "hamburg",
      "bayer_leverkusen",
      "tottenham_hotspur"
    ]
  },
  {
    "careerProfileId": "danijel_subasic",
    "name": "Danijel Subašić",
    "nationality": "Croatia",
    "europeanTopFlightClubIds": [
      "hajduk_split",
      "monaco"
    ]
  },
  {
    "careerProfileId": "djibril_sidibe",
    "name": "Djibril Sidibé",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "lille",
      "monaco",
      "everton",
      "aek_athens"
    ]
  },
  {
    "careerProfileId": "kamil_glik",
    "name": "Kamil Glik",
    "nationality": "Poland",
    "europeanTopFlightClubIds": [
      "palermo",
      "torino",
      "monaco",
      "benevento"
    ]
  },
  {
    "careerProfileId": "jemerson",
    "name": "Jemerson",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "monaco",
      "metz"
    ]
  },
  {
    "careerProfileId": "benjamin_mendy",
    "name": "Benjamin Mendy",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "marseille",
      "monaco",
      "manchester_city",
      "lorient",
      "zurich"
    ]
  },
  {
    "careerProfileId": "tiemoue_bakayoko",
    "name": "Tiémoué Bakayoko",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "rennes",
      "monaco",
      "chelsea",
      "ac_milan",
      "napoli",
      "lorient"
    ]
  },
  {
    "careerProfileId": "thomas_lemar",
    "name": "Thomas Lemar",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "caen",
      "monaco",
      "atletico_madrid",
      "girona"
    ]
  },
  {
    "careerProfileId": "radamel_falcao",
    "name": "Radamel Falcao",
    "nationality": "Colombia",
    "europeanTopFlightClubIds": [
      "porto",
      "atletico_madrid",
      "monaco",
      "manchester_united",
      "chelsea",
      "galatasaray",
      "rayo_vallecano"
    ]
  },
  {
    "careerProfileId": "kylian_mbappe",
    "name": "Kylian Mbappé",
    "nationality": "France",
    "europeanTopFlightClubIds": [
      "monaco",
      "paris_saint_germain",
      "real_madrid"
    ]
  },
  {
    "careerProfileId": "alessandro_florenzi",
    "name": "Alessandro Florenzi",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "roma",
      "valencia",
      "paris_saint_germain",
      "ac_milan"
    ]
  },
  {
    "careerProfileId": "kostas_manolas",
    "name": "Kostas Manolas",
    "nationality": "Greece",
    "europeanTopFlightClubIds": [
      "aek_athens",
      "olympiacos",
      "roma",
      "napoli"
    ]
  },
  {
    "careerProfileId": "federico_fazio",
    "name": "Federico Fazio",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "sevilla",
      "tottenham_hotspur",
      "roma",
      "salernitana"
    ]
  },
  {
    "careerProfileId": "aleksandar_kolarov",
    "name": "Aleksandar Kolarov",
    "nationality": "Serbia",
    "europeanTopFlightClubIds": [
      "lazio",
      "manchester_city",
      "roma",
      "inter"
    ]
  },
  {
    "careerProfileId": "daniele_de_rossi",
    "name": "Daniele De Rossi",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "roma"
    ]
  },
  {
    "careerProfileId": "kevin_strootman",
    "name": "Kevin Strootman",
    "nationality": "Netherlands",
    "europeanTopFlightClubIds": [
      "utrecht",
      "psv",
      "roma",
      "marseille",
      "genoa"
    ]
  },
  {
    "careerProfileId": "radja_nainggolan",
    "name": "Radja Nainggolan",
    "nationality": "Belgium",
    "europeanTopFlightClubIds": [
      "cagliari",
      "roma",
      "inter"
    ]
  },
  {
    "careerProfileId": "cengiz_under",
    "name": "Cengiz Ünder",
    "nationality": "Turkey",
    "europeanTopFlightClubIds": [
      "istanbul_basaksehir",
      "roma",
      "leicester_city",
      "marseille",
      "fenerbahce"
    ]
  },
  {
    "careerProfileId": "edin_dzeko",
    "name": "Edin Džeko",
    "nationality": "Bosnia and Herzegovina",
    "europeanTopFlightClubIds": [
      "wolfsburg",
      "manchester_city",
      "roma",
      "inter",
      "fenerbahce",
      "fiorentina"
    ]
  },
  {
    "careerProfileId": "diego_perotti",
    "name": "Diego Perotti",
    "nationality": "Argentina",
    "europeanTopFlightClubIds": [
      "sevilla",
      "genoa",
      "roma",
      "fenerbahce"
    ]
  },
  {
    "careerProfileId": "alex_meret",
    "name": "Alex Meret",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "spal",
      "napoli"
    ]
  },
  {
    "careerProfileId": "giovanni_di_lorenzo",
    "name": "Giovanni Di Lorenzo",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "empoli",
      "napoli"
    ]
  },
  {
    "careerProfileId": "amir_rrahmani",
    "name": "Amir Rrahmani",
    "nationality": "Kosovo",
    "europeanTopFlightClubIds": [
      "dinamo_zagreb",
      "hellas_verona",
      "napoli"
    ]
  },
  {
    "careerProfileId": "kim_min_jae",
    "name": "Kim Min-jae",
    "nationality": "South Korea",
    "europeanTopFlightClubIds": [
      "fenerbahce",
      "napoli",
      "bayern_munich"
    ]
  },
  {
    "careerProfileId": "mario_rui",
    "name": "Mário Rui",
    "nationality": "Portugal",
    "europeanTopFlightClubIds": [
      "empoli",
      "roma",
      "napoli"
    ]
  },
  {
    "careerProfileId": "stanislav_lobotka",
    "name": "Stanislav Lobotka",
    "nationality": "Slovakia",
    "europeanTopFlightClubIds": [
      "celta_vigo",
      "napoli"
    ]
  },
  {
    "careerProfileId": "andre_frank_zambo_anguissa",
    "name": "André-Frank Zambo Anguissa",
    "nationality": "Cameroon",
    "europeanTopFlightClubIds": [
      "marseille",
      "fulham",
      "villarreal",
      "napoli"
    ]
  },
  {
    "careerProfileId": "piotr_zielinski",
    "name": "Piotr Zieliński",
    "nationality": "Poland",
    "europeanTopFlightClubIds": [
      "udinese",
      "empoli",
      "napoli",
      "inter"
    ]
  },
  {
    "careerProfileId": "matteo_politano",
    "name": "Matteo Politano",
    "nationality": "Italy",
    "europeanTopFlightClubIds": [
      "sassuolo",
      "inter",
      "napoli"
    ]
  },
  {
    "careerProfileId": "victor_osimhen",
    "name": "Victor Osimhen",
    "nationality": "Nigeria",
    "europeanTopFlightClubIds": [
      "wolfsburg",
      "lille",
      "napoli",
      "galatasaray"
    ]
  },
  {
    "careerProfileId": "atsuto_uchida",
    "name": "Atsuto Uchida",
    "nationality": "Japan",
    "europeanTopFlightClubIds": [
      "schalke_04"
    ]
  },
  {
    "careerProfileId": "benedikt_howedes",
    "name": "Benedikt Höwedes",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "schalke_04",
      "juventus"
    ]
  },
  {
    "careerProfileId": "christoph_metzelder",
    "name": "Christoph Metzelder",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "borussia_dortmund",
      "real_madrid",
      "schalke_04"
    ]
  },
  {
    "careerProfileId": "hans_sarpei",
    "name": "Hans Sarpei",
    "nationality": "Ghana",
    "europeanTopFlightClubIds": [
      "duisburg",
      "wolfsburg",
      "bayer_leverkusen",
      "schalke_04"
    ]
  },
  {
    "careerProfileId": "jose_manuel_jurado",
    "name": "José Manuel Jurado",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "atletico_madrid",
      "mallorca",
      "schalke_04",
      "spartak_moscow",
      "watford"
    ]
  },
  {
    "careerProfileId": "julian_draxler",
    "name": "Julian Draxler",
    "nationality": "Germany",
    "europeanTopFlightClubIds": [
      "schalke_04",
      "wolfsburg",
      "paris_saint_germain",
      "benfica"
    ]
  },
  {
    "careerProfileId": "jefferson_farfan",
    "name": "Jefferson Farfán",
    "nationality": "Peru",
    "europeanTopFlightClubIds": [
      "psv",
      "schalke_04",
      "lokomotiv_moscow"
    ]
  },
  {
    "careerProfileId": "raul",
    "name": "Raúl",
    "nationality": "Spain",
    "europeanTopFlightClubIds": [
      "real_madrid",
      "schalke_04"
    ]
  },
  {
    "careerProfileId": "edu",
    "name": "Edu",
    "nationality": "Brazil",
    "europeanTopFlightClubIds": [
      "mainz_05",
      "schalke_04"
    ]
  }
] as UclCareerProfile[];

export const UCL_CLUBS: UclClub[] = [
  {
    "clubId": "ac_milan",
    "displayName": "AC Milan",
    "crestAsset": "/assets/clubs/ac_milan.svg"
  },
  {
    "clubId": "aek_athens",
    "displayName": "AEK Athens",
    "crestAsset": "/assets/clubs/aek_athens.svg"
  },
  {
    "clubId": "ajax",
    "displayName": "Ajax",
    "crestAsset": "/assets/clubs/ajax.svg"
  },
  {
    "clubId": "albacete",
    "displayName": "Albacete",
    "crestAsset": "/assets/clubs/albacete.svg"
  },
  {
    "clubId": "anderlecht",
    "displayName": "Anderlecht",
    "crestAsset": "/assets/clubs/anderlecht.svg"
  },
  {
    "clubId": "antalyaspor",
    "displayName": "Antalyaspor",
    "crestAsset": "/assets/clubs/antalyaspor.svg"
  },
  {
    "clubId": "anzhi_makhachkala",
    "displayName": "Anzhi Makhachkala",
    "crestAsset": "/assets/clubs/anzhi_makhachkala.svg"
  },
  {
    "clubId": "arsenal",
    "displayName": "Arsenal",
    "crestAsset": "/assets/clubs/arsenal.svg"
  },
  {
    "clubId": "aston_villa",
    "displayName": "Aston Villa",
    "crestAsset": "/assets/clubs/aston_villa.svg"
  },
  {
    "clubId": "atalanta",
    "displayName": "Atalanta",
    "crestAsset": "/assets/clubs/atalanta.svg"
  },
  {
    "clubId": "athletic_club",
    "displayName": "Athletic Club",
    "crestAsset": "/assets/clubs/athletic_club.svg"
  },
  {
    "clubId": "atletico_madrid",
    "displayName": "Atlético Madrid",
    "crestAsset": "/assets/clubs/atletico_madrid.svg"
  },
  {
    "clubId": "augsburg",
    "displayName": "Augsburg",
    "crestAsset": "/assets/clubs/augsburg.svg"
  },
  {
    "clubId": "barcelona",
    "displayName": "Barcelona",
    "crestAsset": "/assets/clubs/barcelona.svg"
  },
  {
    "clubId": "bari",
    "displayName": "Bari",
    "crestAsset": "/assets/clubs/bari.svg"
  },
  {
    "clubId": "basel",
    "displayName": "Basel",
    "crestAsset": "/assets/clubs/basel.svg"
  },
  {
    "clubId": "bayer_leverkusen",
    "displayName": "Bayer Leverkusen",
    "crestAsset": "/assets/clubs/bayer_leverkusen.svg"
  },
  {
    "clubId": "bayern_munich",
    "displayName": "Bayern Munich",
    "crestAsset": "/assets/clubs/bayern_munich.svg"
  },
  {
    "clubId": "benevento",
    "displayName": "Benevento",
    "crestAsset": "/assets/clubs/benevento.svg"
  },
  {
    "clubId": "benfica",
    "displayName": "Benfica",
    "crestAsset": "/assets/clubs/benfica.svg"
  },
  {
    "clubId": "beveren",
    "displayName": "Beveren",
    "crestAsset": "/assets/clubs/beveren.svg"
  },
  {
    "clubId": "birmingham_city",
    "displayName": "Birmingham City",
    "crestAsset": "/assets/clubs/birmingham_city.svg"
  },
  {
    "clubId": "boavista",
    "displayName": "Boavista",
    "crestAsset": "/assets/clubs/boavista.svg"
  },
  {
    "clubId": "bolton_wanderers",
    "displayName": "Bolton Wanderers",
    "crestAsset": "/assets/clubs/bolton_wanderers.svg"
  },
  {
    "clubId": "borussia_dortmund",
    "displayName": "Borussia Dortmund",
    "crestAsset": "/assets/clubs/borussia_dortmund.svg"
  },
  {
    "clubId": "borussia_monchengladbach",
    "displayName": "Borussia Mönchengladbach",
    "crestAsset": "/assets/clubs/borussia_monchengladbach.svg"
  },
  {
    "clubId": "bournemouth",
    "displayName": "Bournemouth",
    "crestAsset": "/assets/clubs/bournemouth.svg"
  },
  {
    "clubId": "braga",
    "displayName": "Braga",
    "crestAsset": "/assets/clubs/braga.svg"
  },
  {
    "clubId": "brentford",
    "displayName": "Brentford",
    "crestAsset": "/assets/clubs/brentford.svg"
  },
  {
    "clubId": "brescia",
    "displayName": "Brescia",
    "crestAsset": "/assets/clubs/brescia.svg"
  },
  {
    "clubId": "burnley",
    "displayName": "Burnley",
    "crestAsset": "/assets/clubs/burnley.svg"
  },
  {
    "clubId": "caen",
    "displayName": "Caen",
    "crestAsset": "/assets/clubs/caen.svg"
  },
  {
    "clubId": "cagliari",
    "displayName": "Cagliari",
    "crestAsset": "/assets/clubs/cagliari.svg"
  },
  {
    "clubId": "celta_vigo",
    "displayName": "Celta Vigo",
    "crestAsset": "/assets/clubs/celta_vigo.svg"
  },
  {
    "clubId": "celtic",
    "displayName": "Celtic",
    "crestAsset": "/assets/clubs/celtic.svg"
  },
  {
    "clubId": "charleroi",
    "displayName": "Charleroi",
    "crestAsset": "/assets/clubs/charleroi.svg"
  },
  {
    "clubId": "chelsea",
    "displayName": "Chelsea",
    "crestAsset": "/assets/clubs/chelsea.svg"
  },
  {
    "clubId": "chievo",
    "displayName": "Chievo",
    "crestAsset": "/assets/clubs/chievo.svg"
  },
  {
    "clubId": "como",
    "displayName": "Como",
    "crestAsset": "/assets/clubs/como.svg"
  },
  {
    "clubId": "crystal_palace",
    "displayName": "Crystal Palace",
    "crestAsset": "/assets/clubs/crystal_palace.svg"
  },
  {
    "clubId": "deportivo_la_coruna",
    "displayName": "Deportivo La Coruña",
    "crestAsset": "/assets/clubs/deportivo_la_coruna.svg"
  },
  {
    "clubId": "dinamo_zagreb",
    "displayName": "Dinamo Zagreb",
    "crestAsset": "/assets/clubs/dinamo_zagreb.svg"
  },
  {
    "clubId": "duisburg",
    "displayName": "Duisburg",
    "crestAsset": "/assets/clubs/duisburg.svg"
  },
  {
    "clubId": "dundee_united",
    "displayName": "Dundee United",
    "crestAsset": "/assets/clubs/dundee_united.svg"
  },
  {
    "clubId": "eintracht_frankfurt",
    "displayName": "Eintracht Frankfurt",
    "crestAsset": "/assets/clubs/eintracht_frankfurt.svg"
  },
  {
    "clubId": "empoli",
    "displayName": "Empoli",
    "crestAsset": "/assets/clubs/empoli.svg"
  },
  {
    "clubId": "everton",
    "displayName": "Everton",
    "crestAsset": "/assets/clubs/everton.svg"
  },
  {
    "clubId": "fenerbahce",
    "displayName": "Fenerbahçe",
    "crestAsset": "/assets/clubs/fenerbahce.svg"
  },
  {
    "clubId": "feyenoord",
    "displayName": "Feyenoord",
    "crestAsset": "/assets/clubs/feyenoord.svg"
  },
  {
    "clubId": "fiorentina",
    "displayName": "Fiorentina",
    "crestAsset": "/assets/clubs/fiorentina.svg"
  },
  {
    "clubId": "fulham",
    "displayName": "Fulham",
    "crestAsset": "/assets/clubs/fulham.svg"
  },
  {
    "clubId": "galatasaray",
    "displayName": "Galatasaray",
    "crestAsset": "/assets/clubs/galatasaray.svg"
  },
  {
    "clubId": "genk",
    "displayName": "Genk",
    "crestAsset": "/assets/clubs/genk.svg"
  },
  {
    "clubId": "genoa",
    "displayName": "Genoa",
    "crestAsset": "/assets/clubs/genoa.svg"
  },
  {
    "clubId": "girona",
    "displayName": "Girona",
    "crestAsset": "/assets/clubs/girona.svg"
  },
  {
    "clubId": "grasshopper",
    "displayName": "Grasshopper",
    "crestAsset": "/assets/clubs/grasshopper.svg"
  },
  {
    "clubId": "groningen",
    "displayName": "Groningen",
    "crestAsset": "/assets/clubs/groningen.svg"
  },
  {
    "clubId": "guingamp",
    "displayName": "Guingamp",
    "crestAsset": "/assets/clubs/guingamp.svg"
  },
  {
    "clubId": "hajduk_split",
    "displayName": "Hajduk Split",
    "crestAsset": "/assets/clubs/hajduk_split.svg"
  },
  {
    "clubId": "halmstad",
    "displayName": "Halmstad",
    "crestAsset": "/assets/clubs/halmstad.svg"
  },
  {
    "clubId": "hamburg",
    "displayName": "Hamburg",
    "crestAsset": "/assets/clubs/hamburg.svg"
  },
  {
    "clubId": "heerenveen",
    "displayName": "Heerenveen",
    "crestAsset": "/assets/clubs/heerenveen.svg"
  },
  {
    "clubId": "hellas_verona",
    "displayName": "Hellas Verona",
    "crestAsset": "/assets/clubs/hellas_verona.svg"
  },
  {
    "clubId": "hertha_bsc",
    "displayName": "Hertha BSC",
    "crestAsset": "/assets/clubs/hertha_bsc.svg"
  },
  {
    "clubId": "hoffenheim",
    "displayName": "Hoffenheim",
    "crestAsset": "/assets/clubs/hoffenheim.svg"
  },
  {
    "clubId": "hull_city",
    "displayName": "Hull City",
    "crestAsset": "/assets/clubs/hull_city.svg"
  },
  {
    "clubId": "inter",
    "displayName": "Inter",
    "crestAsset": "/assets/clubs/inter.svg"
  },
  {
    "clubId": "juventus",
    "displayName": "Juventus",
    "crestAsset": "/assets/clubs/juventus.svg"
  },
  {
    "clubId": "kaiserslautern",
    "displayName": "Kaiserslautern",
    "crestAsset": "/assets/clubs/kaiserslautern.svg"
  },
  {
    "clubId": "konyaspor",
    "displayName": "Konyaspor",
    "crestAsset": "/assets/clubs/konyaspor.svg"
  },
  {
    "clubId": "koln",
    "displayName": "Köln",
    "crestAsset": "/assets/clubs/koln.svg"
  },
  {
    "clubId": "lazio",
    "displayName": "Lazio",
    "crestAsset": "/assets/clubs/lazio.svg"
  },
  {
    "clubId": "lech_poznan",
    "displayName": "Lech Poznań",
    "crestAsset": "/assets/clubs/lech_poznan.svg"
  },
  {
    "clubId": "leeds_united",
    "displayName": "Leeds United",
    "crestAsset": "/assets/clubs/leeds_united.svg"
  },
  {
    "clubId": "leicester_city",
    "displayName": "Leicester City",
    "crestAsset": "/assets/clubs/leicester_city.svg"
  },
  {
    "clubId": "lens",
    "displayName": "Lens",
    "crestAsset": "/assets/clubs/lens.svg"
  },
  {
    "clubId": "levante",
    "displayName": "Levante",
    "crestAsset": "/assets/clubs/levante.svg"
  },
  {
    "clubId": "lille",
    "displayName": "Lille",
    "crestAsset": "/assets/clubs/lille.svg"
  },
  {
    "clubId": "liverpool",
    "displayName": "Liverpool",
    "crestAsset": "/assets/clubs/liverpool.svg"
  },
  {
    "clubId": "lokomotiv_moscow",
    "displayName": "Lokomotiv Moscow",
    "crestAsset": "/assets/clubs/lokomotiv_moscow.svg"
  },
  {
    "clubId": "lorient",
    "displayName": "Lorient",
    "crestAsset": "/assets/clubs/lorient.svg"
  },
  {
    "clubId": "lyn",
    "displayName": "Lyn",
    "crestAsset": "/assets/clubs/lyn.svg"
  },
  {
    "clubId": "lyon",
    "displayName": "Lyon",
    "crestAsset": "/assets/clubs/lyon.svg"
  },
  {
    "clubId": "mainz_05",
    "displayName": "Mainz 05",
    "crestAsset": "/assets/clubs/mainz_05.svg"
  },
  {
    "clubId": "mallorca",
    "displayName": "Mallorca",
    "crestAsset": "/assets/clubs/mallorca.svg"
  },
  {
    "clubId": "manchester_city",
    "displayName": "Manchester City",
    "crestAsset": "/assets/clubs/manchester_city.svg"
  },
  {
    "clubId": "manchester_united",
    "displayName": "Manchester United",
    "crestAsset": "/assets/clubs/manchester_united.svg"
  },
  {
    "clubId": "marseille",
    "displayName": "Marseille",
    "crestAsset": "/assets/clubs/marseille.svg"
  },
  {
    "clubId": "metz",
    "displayName": "Metz",
    "crestAsset": "/assets/clubs/metz.svg"
  },
  {
    "clubId": "molde",
    "displayName": "Molde",
    "crestAsset": "/assets/clubs/molde.svg"
  },
  {
    "clubId": "monaco",
    "displayName": "Monaco",
    "crestAsset": "/assets/clubs/monaco.svg"
  },
  {
    "clubId": "nec_nijmegen",
    "displayName": "NEC Nijmegen",
    "crestAsset": "/assets/clubs/nec_nijmegen.svg"
  },
  {
    "clubId": "nantes",
    "displayName": "Nantes",
    "crestAsset": "/assets/clubs/nantes.svg"
  },
  {
    "clubId": "napoli",
    "displayName": "Napoli",
    "crestAsset": "/assets/clubs/napoli.svg"
  },
  {
    "clubId": "newcastle_united",
    "displayName": "Newcastle United",
    "crestAsset": "/assets/clubs/newcastle_united.svg"
  },
  {
    "clubId": "nice",
    "displayName": "Nice",
    "crestAsset": "/assets/clubs/nice.svg"
  },
  {
    "clubId": "nottingham_forest",
    "displayName": "Nottingham Forest",
    "crestAsset": "/assets/clubs/nottingham_forest.svg"
  },
  {
    "clubId": "nurnberg",
    "displayName": "Nürnberg",
    "crestAsset": "/assets/clubs/nurnberg.svg"
  },
  {
    "clubId": "olympiacos",
    "displayName": "Olympiacos",
    "crestAsset": "/assets/clubs/olympiacos.svg"
  },
  {
    "clubId": "osasuna",
    "displayName": "Osasuna",
    "crestAsset": "/assets/clubs/osasuna.svg"
  },
  {
    "clubId": "psv",
    "displayName": "PSV",
    "crestAsset": "/assets/clubs/psv.svg"
  },
  {
    "clubId": "palermo",
    "displayName": "Palermo",
    "crestAsset": "/assets/clubs/palermo.svg"
  },
  {
    "clubId": "panathinaikos",
    "displayName": "Panathinaikos",
    "crestAsset": "/assets/clubs/panathinaikos.svg"
  },
  {
    "clubId": "paris_saint_germain",
    "displayName": "Paris Saint-Germain",
    "crestAsset": "/assets/clubs/paris_saint_germain.svg"
  },
  {
    "clubId": "parma",
    "displayName": "Parma",
    "crestAsset": "/assets/clubs/parma.svg"
  },
  {
    "clubId": "porto",
    "displayName": "Porto",
    "crestAsset": "/assets/clubs/porto.svg"
  },
  {
    "clubId": "portsmouth",
    "displayName": "Portsmouth",
    "crestAsset": "/assets/clubs/portsmouth.svg"
  },
  {
    "clubId": "queens_park_rangers",
    "displayName": "Queens Park Rangers",
    "crestAsset": "/assets/clubs/queens_park_rangers.svg"
  },
  {
    "clubId": "rangers",
    "displayName": "Rangers",
    "crestAsset": "/assets/clubs/rangers.svg"
  },
  {
    "clubId": "rayo_vallecano",
    "displayName": "Rayo Vallecano",
    "crestAsset": "/assets/clubs/rayo_vallecano.svg"
  },
  {
    "clubId": "real_betis",
    "displayName": "Real Betis",
    "crestAsset": "/assets/clubs/real_betis.svg"
  },
  {
    "clubId": "real_madrid",
    "displayName": "Real Madrid",
    "crestAsset": "/assets/clubs/real_madrid.svg"
  },
  {
    "clubId": "real_zaragoza",
    "displayName": "Real Zaragoza",
    "crestAsset": "/assets/clubs/real_zaragoza.svg"
  },
  {
    "clubId": "red_bull_salzburg",
    "displayName": "Red Bull Salzburg",
    "crestAsset": "/assets/clubs/red_bull_salzburg.svg"
  },
  {
    "clubId": "red_star_belgrade",
    "displayName": "Red Star Belgrade",
    "crestAsset": "/assets/clubs/red_star_belgrade.svg"
  },
  {
    "clubId": "rennes",
    "displayName": "Rennes",
    "crestAsset": "/assets/clubs/rennes.svg"
  },
  {
    "clubId": "rio_ave",
    "displayName": "Rio Ave",
    "crestAsset": "/assets/clubs/rio_ave.svg"
  },
  {
    "clubId": "roma",
    "displayName": "Roma",
    "crestAsset": "/assets/clubs/roma.svg"
  },
  {
    "clubId": "royal_antwerp",
    "displayName": "Royal Antwerp",
    "crestAsset": "/assets/clubs/royal_antwerp.svg"
  },
  {
    "clubId": "rubin_kazan",
    "displayName": "Rubin Kazan",
    "crestAsset": "/assets/clubs/rubin_kazan.svg"
  },
  {
    "clubId": "spal",
    "displayName": "SPAL",
    "crestAsset": "/assets/clubs/spal.svg"
  },
  {
    "clubId": "salernitana",
    "displayName": "Salernitana",
    "crestAsset": "/assets/clubs/salernitana.svg"
  },
  {
    "clubId": "sampdoria",
    "displayName": "Sampdoria",
    "crestAsset": "/assets/clubs/sampdoria.svg"
  },
  {
    "clubId": "sassuolo",
    "displayName": "Sassuolo",
    "crestAsset": "/assets/clubs/sassuolo.svg"
  },
  {
    "clubId": "schalke_04",
    "displayName": "Schalke 04",
    "crestAsset": "/assets/clubs/schalke_04.svg"
  },
  {
    "clubId": "sevilla",
    "displayName": "Sevilla",
    "crestAsset": "/assets/clubs/sevilla.svg"
  },
  {
    "clubId": "shakhtar_donetsk",
    "displayName": "Shakhtar Donetsk",
    "crestAsset": "/assets/clubs/shakhtar_donetsk.svg"
  },
  {
    "clubId": "sochaux",
    "displayName": "Sochaux",
    "crestAsset": "/assets/clubs/sochaux.svg"
  },
  {
    "clubId": "southampton",
    "displayName": "Southampton",
    "crestAsset": "/assets/clubs/southampton.svg"
  },
  {
    "clubId": "sparta_prague",
    "displayName": "Sparta Prague",
    "crestAsset": "/assets/clubs/sparta_prague.svg"
  },
  {
    "clubId": "spartak_moscow",
    "displayName": "Spartak Moscow",
    "crestAsset": "/assets/clubs/spartak_moscow.svg"
  },
  {
    "clubId": "sporting_cp",
    "displayName": "Sporting CP",
    "crestAsset": "/assets/clubs/sporting_cp.svg"
  },
  {
    "clubId": "standard_liege",
    "displayName": "Standard Liège",
    "crestAsset": "/assets/clubs/standard_liege.svg"
  },
  {
    "clubId": "stuttgart",
    "displayName": "Stuttgart",
    "crestAsset": "/assets/clubs/stuttgart.svg"
  },
  {
    "clubId": "sunderland",
    "displayName": "Sunderland",
    "crestAsset": "/assets/clubs/sunderland.svg"
  },
  {
    "clubId": "torino",
    "displayName": "Torino",
    "crestAsset": "/assets/clubs/torino.svg"
  },
  {
    "clubId": "tottenham_hotspur",
    "displayName": "Tottenham Hotspur",
    "crestAsset": "/assets/clubs/tottenham_hotspur.svg"
  },
  {
    "clubId": "toulouse",
    "displayName": "Toulouse",
    "crestAsset": "/assets/clubs/toulouse.svg"
  },
  {
    "clubId": "twente",
    "displayName": "Twente",
    "crestAsset": "/assets/clubs/twente.svg"
  },
  {
    "clubId": "udinese",
    "displayName": "Udinese",
    "crestAsset": "/assets/clubs/udinese.svg"
  },
  {
    "clubId": "union_berlin",
    "displayName": "Union Berlin",
    "crestAsset": "/assets/clubs/union_berlin.svg"
  },
  {
    "clubId": "utrecht",
    "displayName": "Utrecht",
    "crestAsset": "/assets/clubs/utrecht.svg"
  },
  {
    "clubId": "valencia",
    "displayName": "Valencia",
    "crestAsset": "/assets/clubs/valencia.svg"
  },
  {
    "clubId": "valladolid",
    "displayName": "Valladolid",
    "crestAsset": "/assets/clubs/valladolid.svg"
  },
  {
    "clubId": "verona",
    "displayName": "Verona",
    "crestAsset": "/assets/clubs/verona.svg"
  },
  {
    "clubId": "villarreal",
    "displayName": "Villarreal",
    "crestAsset": "/assets/clubs/villarreal.svg"
  },
  {
    "clubId": "watford",
    "displayName": "Watford",
    "crestAsset": "/assets/clubs/watford.svg"
  },
  {
    "clubId": "werder_bremen",
    "displayName": "Werder Bremen",
    "crestAsset": "/assets/clubs/werder_bremen.svg"
  },
  {
    "clubId": "west_ham_united",
    "displayName": "West Ham United",
    "crestAsset": "/assets/clubs/west_ham_united.svg"
  },
  {
    "clubId": "wisa_krakow",
    "displayName": "Wisła Kraków",
    "crestAsset": "/assets/clubs/wisa_krakow.svg"
  },
  {
    "clubId": "wolfsburg",
    "displayName": "Wolfsburg",
    "crestAsset": "/assets/clubs/wolfsburg.svg"
  },
  {
    "clubId": "wolverhampton_wanderers",
    "displayName": "Wolverhampton Wanderers",
    "crestAsset": "/assets/clubs/wolverhampton_wanderers.svg"
  },
  {
    "clubId": "zurich",
    "displayName": "Zürich",
    "crestAsset": "/assets/clubs/zurich.svg"
  },
  {
    "clubId": "istanbul_basaksehir",
    "displayName": "İstanbul Başakşehir",
    "crestAsset": "/assets/clubs/istanbul_basaksehir.svg"
  },
  {
    "clubId": "trabzonspor",
    "displayName": "Trabzonspor",
    "crestAsset": ""
  }
] as UclClub[];

export const UCL_PROFILE_BY_ID = Object.fromEntries(
  UCL_CAREER_PROFILES.map((p) => [p.careerProfileId, p]),
) as Record<string, UclCareerProfile>;

export const UCL_CLUB_BY_ID = Object.fromEntries(
  UCL_CLUBS.map((c) => [c.clubId, c]),
) as Record<string, UclClub>;

export const UCL_PLAYERS_BY_TEAM = UCL_PLAYERS.reduce<Record<string, UclHistoricalPlayer[]>>(
  (acc, p) => {
    const key = `${p.team}|${p.season}`;
    (acc[key] ??= []).push(p);
    return acc;
  },
  {},
);
