export type Tier = "legendary" | "exceptional" | "verygood" | "okay" | "average";

/** Only these positions exist. Every player has 1 or 2, never crossing groups. */
export type Pos = "GK" | "RB" | "CB" | "LB" | "CDM" | "CM" | "CAM" | "RW" | "LW" | "ST";

export type PosGroup = "GK" | "DEF" | "MID" | "ATT";

export const posGroup = (p: Pos): PosGroup =>
  p === "GK" ? "GK" : ["LB", "CB", "RB"].includes(p) ? "DEF" : ["CDM", "CM", "CAM"].includes(p) ? "MID" : "ATT";

export interface Player {
  id: string;
  name: string;
  nation: string;
  positions: Pos[];
  ovr: number;
  club: string;
  season: string;
}

export interface Team {
  id: string;
  club: string;
  season: string;
  tier: Tier;
  players: Player[];
}

const CODES: Record<string, string> = {
  Germany: "de", Cameroon: "cm", England: "gb-eng", "Ivory Coast": "ci", Sweden: "se",
  France: "fr", Brazil: "br", Netherlands: "nl", "Czech Republic": "cz", Portugal: "pt",
  Iceland: "is", Ireland: "ie", Serbia: "rs", Wales: "gb-wls", Argentina: "ar",
  Spain: "es", Belgium: "be", Norway: "no", Switzerland: "ch", Egypt: "eg",
  Senegal: "sn", Scotland: "gb-sct", Denmark: "dk", Jamaica: "jm", Austria: "at",
  Algeria: "dz", Japan: "jp", Kenya: "ke", "South Korea": "kr", Croatia: "hr",
  Uruguay: "uy", Turkey: "tr", Italy: "it", "North Macedonia": "mk", Chile: "cl",
  Poland: "pl", "Costa Rica": "cr", Kosovo: "xk", Slovakia: "sk", Nigeria: "ng",
  Georgia: "ge", "Burkina Faso": "bf", Ecuador: "ec", Finland: "fi", Morocco: "ma",
  "Bosnia and Herzegovina": "ba", Colombia: "co", Guinea: "gn", "Northern Ireland": "gb-nir",
  Bulgaria: "bg", Romania: "ro", "South Africa": "za", Slovenia: "si", Paraguay: "py",
  "United States": "us", Ukraine: "ua", Montenegro: "me",
  "Soviet Union": "ru",
};

export const flagCode = (nation: string) => CODES[nation] ?? "un";

interface RawTeam {
  club: string;
  season: string;
  tier: Tier;
  rows: string[];
}

/** Legacy/wide labels collapse into the ten canonical positions. */
const ALIAS: Record<string, Pos> = {
  GK: "GK", LB: "LB", CB: "CB", RB: "RB",
  CDM: "CDM", CM: "CM", CAM: "CAM",
  LW: "LW", RW: "RW", ST: "ST",
  LM: "LW", RM: "RW", CF: "ST",
};

/** Season-accurate corrections where the raw label was too generous. */
const OVERRIDES: Record<string, Pos[]> = {
  "Andrea Pirlo": ["CDM", "CM"],
  "Paolo Maldini": ["LB", "CB"],
  Cafu: ["RB"],
  "Robert Lewandowski": ["ST"],
  "Francesco Totti": ["ST", "CAM"],
  "Bernardo Silva": ["RW", "CM"],
  "Erling Haaland": ["ST"],
  "Dani Parejo": ["CM"],
  "Harry Kane": ["ST"],
  "Jamie Vardy": ["ST"],
  "Riyad Mahrez": ["RW"],
  "N'Golo Kanté": ["CDM", "CM"],
  "Kevin De Bruyne": ["CM", "CAM"],
  "Thierry Henry": ["ST", "LW"],
  "Mohamed Salah": ["RW"],
  "Virgil van Dijk": ["CB"],
  "Sergio Busquets": ["CDM"],
  Xavi: ["CM"],
  "Toni Kroos": ["CM"],
  "Luka Modrić": ["CM"],
  "Sergio Ramos": ["CB"],
  "Gareth Bale": ["RW"],
  "Karim Benzema": ["ST"],
  "Victor Osimhen": ["ST"],
  "Kylian Mbappé": ["LW", "ST"],
  "Florian Wirtz": ["CAM"],
  "Marco Reus": ["LW", "CAM"],
  "Wayne Rooney": ["ST"],
  "Andrés Iniesta": ["CM", "CAM"],
  "Javier Zanetti": ["RB", "LB"],
  "Raúl García": ["CM", "CAM"],
  Lima: ["CM"],
  Fabinho: ["CDM", "CM"],
  "Piero Hincapié": ["CB", "LB"],
  "Jeremie Frimpong": ["RB"],
  "Juan Foyth": ["RB", "CB"],
  "Daley Blind": ["CB", "LB"],
  "Didier Agathe": ["RB"],
  "Joos Valgaeren": ["CB", "LB"],
  "William Gallas": ["LB", "CB"],
  "Siniša Mihajlović": ["CB", "LB"],
  "Paolo Negro": ["RB", "CB"],
  "Dan Burn": ["LB", "CB"],
  "Neymar Jr": ["LW"],
  Pelé: ["RW", "ST"],
  "Diego Maradona": ["LW"],
  "Johan Cruyff": ["CM", "CAM"],
  "Juan Román Riquelme": ["CAM", "CM"],
  "Jay-Jay Okocha": ["CAM", "CM"],
  "Ricardo Quaresma": ["RW"],
  Robinho: ["LW"],
  "Dimitar Berbatov": ["ST"],
};

function normalizePositions(name: string, raw: string): Pos[] {
  const override = OVERRIDES[name];
  if (override) return override;
  const mapped = raw
    .split(",")
    .map((p) => ALIAS[p.trim()])
    .filter(Boolean) as Pos[];
  const unique = [...new Set(mapped)];
  if (!unique.length) return ["CM"];
  if (unique[0] === "GK") return ["GK"];
  const group = posGroup(unique[0]);
  return unique.filter((p) => posGroup(p) === group).slice(0, 2);
}

const RAW: RawTeam[] = [
  { club: "Arsenal", season: "2003/04", tier: "exceptional", rows: [
    "Jens Lehmann|Germany|GK|85", "Lauren|Cameroon|RB|82", "Sol Campbell|England|CB|86",
    "Kolo Touré|Ivory Coast|CB|82", "Ashley Cole|England|LB|85", "Freddie Ljungberg|Sweden|RM,CM|85",
    "Patrick Vieira|France|CM,CDM|89", "Gilberto Silva|Brazil|CDM|82", "Robert Pirès|France|LM,LW|87",
    "Thierry Henry|France|ST,LW|94", "Dennis Bergkamp|Netherlands|CF,ST|89" ] },
  { club: "Chelsea", season: "2004/05", tier: "exceptional", rows: [
    "Petr Čech|Czech Republic|GK|88", "Paulo Ferreira|Portugal|RB|82", "John Terry|England|CB|88",
    "Ricardo Carvalho|Portugal|CB|86", "William Gallas|France|LB,CB|85", "Claude Makélélé|France|CDM|86",
    "Frank Lampard|England|CM|90", "Damien Duff|Ireland|LW,LM|86", "Arjen Robben|Netherlands|RW,LW|86",
    "Didier Drogba|Ivory Coast|ST|87", "Eiður Guðjohnsen|Iceland|ST,CF|84" ] },
  { club: "Manchester United", season: "2007/08", tier: "legendary", rows: [
    "Edwin van der Sar|Netherlands|GK|87", "Wes Brown|England|RB|79", "Rio Ferdinand|England|CB|88",
    "Nemanja Vidić|Serbia|CB|87", "Patrice Evra|France|LB|85", "Cristiano Ronaldo|Portugal|RW,LW|91",
    "Michael Carrick|England|CM|83", "Paul Scholes|England|CM,CAM|85", "Ryan Giggs|Wales|LM,LW|85",
    "Wayne Rooney|England|ST,CF|88", "Carlos Tévez|Argentina|ST|86" ] },
  { club: "Manchester City", season: "2022/23", tier: "legendary", rows: [
    "Ederson|Brazil|GK|89", "Kyle Walker|England|RB|84", "Rúben Dias|Portugal|CB|88",
    "Manuel Akanji|Switzerland|CB|84", "Nathan Aké|Netherlands|LB,CB|83", "Rodri|Spain|CDM|89",
    "Kevin De Bruyne|Belgium|CM,CAM|91", "İlkay Gündoğan|Germany|CM|85", "Bernardo Silva|Portugal|RW,CM|87",
    "Jack Grealish|England|LW|84", "Erling Haaland|Norway|ST|91" ] },
  { club: "Liverpool", season: "2018/19", tier: "exceptional", rows: [
    "Alisson|Brazil|GK|89", "Trent Alexander-Arnold|England|RB|83", "Virgil van Dijk|Netherlands|CB|90",
    "Joël Matip|Cameroon|CB|82", "Andrew Robertson|Scotland|LB|87", "Fabinho|Brazil|CDM|87",
    "Jordan Henderson|England|CM|83", "Georginio Wijnaldum|Netherlands|CM|84", "Mohamed Salah|Egypt|RW|90",
    "Roberto Firmino|Brazil|ST,CF|86", "Sadio Mané|Senegal|LW|88" ] },
  { club: "Leicester City", season: "2015/16", tier: "verygood", rows: [
    "Kasper Schmeichel|Denmark|GK|84", "Danny Simpson|England|RB|77", "Wes Morgan|Jamaica|CB|81",
    "Robert Huth|Germany|CB|80", "Christian Fuchs|Austria|LB|80", "Riyad Mahrez|Algeria|RW|89",
    "N'Golo Kanté|France|CDM,CM|86", "Danny Drinkwater|England|CM|82", "Marc Albrighton|England|LM,RM|79",
    "Jamie Vardy|England|ST|87", "Shinji Okazaki|Japan|ST,CF|81" ] },
  { club: "Tottenham Hotspur", season: "2016/17", tier: "verygood", rows: [
    "Hugo Lloris|France|GK|88", "Kyle Walker|England|RB|82", "Toby Alderweireld|Belgium|CB|87",
    "Jan Vertonghen|Belgium|CB|85", "Danny Rose|England|LB|84", "Mousa Dembélé|Belgium|CM|84",
    "Victor Wanyama|Kenya|CDM|81", "Christian Eriksen|Denmark|CAM|87", "Dele Alli|England|CAM,CM|84",
    "Son Heung-min|South Korea|LW,ST|84", "Harry Kane|England|ST|89" ] },
  { club: "Barcelona", season: "2010/11", tier: "legendary", rows: [
    "Víctor Valdés|Spain|GK|86", "Dani Alves|Brazil|RB|87", "Gerard Piqué|Spain|CB|87",
    "Carles Puyol|Spain|CB|86", "Éric Abidal|France|LB|84", "Sergio Busquets|Spain|CDM|85",
    "Xavi|Spain|CM|91", "Andrés Iniesta|Spain|CM,CAM|90", "Lionel Messi|Argentina|RW,CF|94",
    "David Villa|Spain|ST,LW|88", "Pedro|Spain|RW,LW|84" ] },
  { club: "Real Madrid", season: "2016/17", tier: "legendary", rows: [
    "Keylor Navas|Costa Rica|GK|85", "Dani Carvajal|Spain|RB|85", "Sergio Ramos|Spain|CB|90",
    "Raphaël Varane|France|CB|85", "Marcelo|Brazil|LB|87", "Casemiro|Brazil|CDM|86",
    "Toni Kroos|Germany|CM|90", "Luka Modrić|Croatia|CM|89", "Gareth Bale|Wales|RW|88",
    "Karim Benzema|France|ST|86", "Cristiano Ronaldo|Portugal|LW,ST|94" ] },
  { club: "Atlético Madrid", season: "2013/14", tier: "exceptional", rows: [
    "Thibaut Courtois|Belgium|GK|86", "Juanfran|Spain|RB|82", "Diego Godín|Uruguay|CB|86",
    "Miranda|Brazil|CB|84", "Filipe Luís|Brazil|LB|84", "Gabi|Spain|CM|81",
    "Tiago|Portugal|CDM|80", "Koke|Spain|CM,CAM|84", "Arda Turan|Turkey|LW,CAM|84",
    "Diego Costa|Spain|ST|84", "Raúl García|Spain|CM,ST|79" ] },
  { club: "Valencia", season: "2003/04", tier: "verygood", rows: [
    "Santiago Cañizares|Spain|GK|85", "Curro Torres|Spain|RB|76", "Roberto Ayala|Argentina|CB|87",
    "Carlos Marchena|Spain|CB|81", "Amedeo Carboni|Italy|LB|79", "Rubén Baraja|Spain|CM|83",
    "David Albelda|Spain|CDM|82", "Vicente|Spain|LW,LM|85", "Francisco Rufete|Spain|RW,RM|79",
    "Pablo Aimar|Argentina|CAM|85", "Mista|Spain|ST|81" ] },
  { club: "AC Milan", season: "2006/07", tier: "exceptional", rows: [
    "Dida|Brazil|GK|84", "Massimo Oddo|Italy|RB|80", "Alessandro Nesta|Italy|CB|89",
    "Paolo Maldini|Italy|CB,LB|87", "Marek Jankulovski|Czech Republic|LB|79", "Gennaro Gattuso|Italy|CDM|84",
    "Andrea Pirlo|Italy|CM|88", "Clarence Seedorf|Netherlands|CM,CAM|86", "Kaká|Brazil|CAM|89",
    "Filippo Inzaghi|Italy|ST|84", "Alberto Gilardino|Italy|ST|82" ] },
  { club: "Inter Milan", season: "2009/10", tier: "exceptional", rows: [
    "Júlio César|Brazil|GK|87", "Maicon|Brazil|RB|87", "Lúcio|Brazil|CB|86",
    "Walter Samuel|Argentina|CB|84", "Javier Zanetti|Argentina|LB,CM|84", "Esteban Cambiasso|Argentina|CDM|85",
    "Thiago Motta|Italy|CM|82", "Wesley Sneijder|Netherlands|CAM|88", "Samuel Eto'o|Cameroon|RW,ST|88",
    "Diego Milito|Argentina|ST|85", "Goran Pandev|North Macedonia|LW,ST|80" ] },
  { club: "Juventus", season: "2014/15", tier: "verygood", rows: [
    "Gianluigi Buffon|Italy|GK|88", "Stephan Lichtsteiner|Switzerland|RB|82", "Leonardo Bonucci|Italy|CB|85",
    "Giorgio Chiellini|Italy|CB|87", "Patrice Evra|France|LB|79", "Paul Pogba|France|CM|88",
    "Arturo Vidal|Chile|CM|86", "Andrea Pirlo|Italy|CM|84", "Claudio Marchisio|Italy|CM,CDM|84",
    "Carlos Tévez|Argentina|ST|86", "Álvaro Morata|Spain|ST|81" ] },
  { club: "Roma", season: "2000/01", tier: "okay", rows: [
    "Francesco Antonioli|Italy|GK|79", "Cafu|Brazil|RB|86", "Walter Samuel|Argentina|CB|84",
    "Zago|Brazil|CB|79", "Vincent Candela|France|LB|82", "Emerson|Brazil|CDM|84",
    "Damiano Tommasi|Italy|CM|80", "Marcos Assunção|Brazil|CM|80", "Francesco Totti|Italy|CAM,CF|89",
    "Gabriel Batistuta|Argentina|ST|88", "Vincenzo Montella|Italy|ST|84" ] },
  { club: "Napoli", season: "2022/23", tier: "verygood", rows: [
    "Alex Meret|Italy|GK|82", "Giovanni Di Lorenzo|Italy|RB|83", "Amir Rrahmani|Kosovo|CB|82",
    "Kim Min-jae|South Korea|CB|85", "Mário Rui|Portugal|LB|79", "Stanislav Lobotka|Slovakia|CDM|84",
    "André-Frank Zambo Anguissa|Cameroon|CM|83", "Piotr Zieliński|Poland|CAM|84", "Matteo Politano|Italy|RW|82",
    "Victor Osimhen|Nigeria|ST|88", "Khvicha Kvaratskhelia|Georgia|LW|86" ] },
  { club: "Bayern Munich", season: "2012/13", tier: "legendary", rows: [
    "Manuel Neuer|Germany|GK|90", "Philipp Lahm|Germany|RB|89", "Jérôme Boateng|Germany|CB|84",
    "Dante|Brazil|CB|84", "David Alaba|Austria|LB|84", "Bastian Schweinsteiger|Germany|CM|88",
    "Javi Martínez|Spain|CDM|85", "Toni Kroos|Germany|CM,CAM|84", "Arjen Robben|Netherlands|RW|89",
    "Franck Ribéry|France|LW|89", "Mario Mandžukić|Croatia|ST|84" ] },
  { club: "Borussia Dortmund", season: "2012/13", tier: "exceptional", rows: [
    "Roman Weidenfeller|Germany|GK|83", "Łukasz Piszczek|Poland|RB|83", "Mats Hummels|Germany|CB|87",
    "Neven Subotić|Serbia|CB|83", "Marcel Schmelzer|Germany|LB|81", "İlkay Gündoğan|Germany|CM|83",
    "Sven Bender|Germany|CDM|81", "Marco Reus|Germany|LW,CAM|85", "Jakub Błaszczykowski|Poland|RW,RM|82",
    "Mario Götze|Germany|CAM|84", "Robert Lewandowski|Poland|ST|87" ] },
  { club: "Bayer Leverkusen", season: "2023/24", tier: "verygood", rows: [
    "Lukáš Hrádecký|Finland|GK|83", "Jeremie Frimpong|Netherlands|RB,RW|83", "Jonathan Tah|Germany|CB|84",
    "Edmond Tapsoba|Burkina Faso|CB|82", "Piero Hincapié|Ecuador|CB,LB|81", "Alejandro Grimaldo|Spain|LB|84",
    "Granit Xhaka|Switzerland|CM|85", "Exequiel Palacios|Argentina|CDM|80", "Florian Wirtz|Germany|CAM|89",
    "Victor Boniface|Nigeria|ST|82", "Patrik Schick|Czech Republic|ST|82" ] },
  { club: "Wolfsburg", season: "2008/09", tier: "average", rows: [
    "Diego Benaglio|Switzerland|GK|82", "Sascha Riether|Germany|RB|76", "Ricardo Costa|Portugal|CB|78",
    "Andrea Barzagli|Italy|CB|81", "Marcel Schäfer|Germany|LB|76", "Josué|Brazil|CDM|79",
    "Makoto Hasebe|Japan|CM|76", "Zvjezdan Misimović|Bosnia and Herzegovina|CAM|82", "Christian Gentner|Germany|CM,RM|76",
    "Grafite|Brazil|ST|82", "Edin Džeko|Bosnia and Herzegovina|ST|82" ] },
  { club: "Monaco", season: "2016/17", tier: "verygood", rows: [
    "Danijel Subašić|Croatia|GK|84", "Djibril Sidibé|France|RB|81", "Kamil Glik|Poland|CB|82",
    "Jemerson|Brazil|CB|79", "Benjamin Mendy|France|LB|81", "Fabinho|Brazil|CDM,RB|83",
    "Tiémoué Bakayoko|France|CM|82", "João Moutinho|Portugal|CM|84", "Bernardo Silva|Portugal|RW|85",
    "Radamel Falcao|Colombia|ST|84", "Kylian Mbappé|France|LW,ST|83" ] },
  { club: "Paris Saint-Germain", season: "2024/25", tier: "exceptional", rows: [
    "Gianluigi Donnarumma|Italy|GK|88", "Achraf Hakimi|Morocco|RB|85", "Marquinhos|Brazil|CB|85",
    "Willian Pacho|Ecuador|CB|82", "Nuno Mendes|Portugal|LB|84", "Vitinha|Portugal|CM|85",
    "João Neves|Portugal|CDM|83", "Fabián Ruiz|Spain|CM|84", "Ousmane Dembélé|France|RW,ST|87",
    "Khvicha Kvaratskhelia|Georgia|LW|86", "Désiré Doué|France|RW,CAM|79" ] },
  { club: "Ajax", season: "2018/19", tier: "exceptional", rows: [
    "André Onana|Cameroon|GK|83", "Noussair Mazraoui|Morocco|RB|78", "Matthijs de Ligt|Netherlands|CB|85",
    "Daley Blind|Netherlands|CB,LB|82", "Nicolás Tagliafico|Argentina|LB|82", "Frenkie de Jong|Netherlands|CM|85",
    "Lasse Schöne|Denmark|CDM|80", "Donny van de Beek|Netherlands|CAM|82", "Hakim Ziyech|Morocco|RW|85",
    "Dušan Tadić|Serbia|LW,CF|84", "David Neres|Brazil|RW,LW|82" ] },
  { club: "Joga Bonito XI", season: "All-Time", tier: "legendary", rows: [
    "René Higuita|Colombia|GK|88", "Cicinho|Brazil|RB|89", "Pepe|Portugal|CB|90",
    "David Luiz|Brazil|CB|89", "Maxwell|Brazil|LB|89", "Juan Román Riquelme|Argentina|CAM,CM|92",
    "Jay-Jay Okocha|Nigeria|CAM,CM|91", "Pablo Aimar|Argentina|CAM,CM|90", "Ricardo Quaresma|Portugal|RW|87",
    "Dimitar Berbatov|Bulgaria|ST|91", "Robinho|Brazil|LW|91" ] },
  { club: "World XI", season: "21st Century", tier: "legendary", rows: [
    "Manuel Neuer|Germany|GK|93", "Dani Alves|Brazil|RB|91", "Sergio Ramos|Spain|CB|92",
    "Virgil van Dijk|Netherlands|CB|91", "Marcelo|Brazil|LB|91", "Sergio Busquets|Spain|CDM|91",
    "Andrés Iniesta|Spain|CM,CAM|93", "Luka Modrić|Croatia|CM|92", "Lionel Messi|Argentina|RW|95",
    "Cristiano Ronaldo|Portugal|ST|95", "Neymar Jr|Brazil|LW|92" ] },
  { club: "Chelsea", season: "2020/21", tier: "exceptional", rows: [
    "Édouard Mendy|Senegal|GK|84", "Reece James|England|RB|82", "Thiago Silva|Brazil|CB|85",
    "Antonio Rüdiger|Germany|CB|84", "Ben Chilwell|England|LB|82", "Jorginho|Italy|CDM|84",
    "Mateo Kovačić|Croatia|CM|84", "Mason Mount|England|CM,CAM|84", "Timo Werner|Germany|LW,ST|82",
    "Kai Havertz|Germany|ST|84", "Christian Pulisic|United States|LW,RW|82" ] },
  { club: "Arsenal", season: "2025/26", tier: "exceptional", rows: [
    "David Raya|Spain|GK|85", "Jurriën Timber|Netherlands|RB,CB|84", "William Saliba|France|CB|87",
    "Gabriel Magalhães|Brazil|CB|86", "Riccardo Calafiori|Italy|LB,CB|82", "Martín Zubimendi|Spain|CDM|85",
    "Declan Rice|England|CM,CDM|87", "Martin Ødegaard|Norway|CAM,CM|87", "Bukayo Saka|England|RW|88",
    "Viktor Gyökeres|Sweden|ST|85", "Gabriel Martinelli|Brazil|LW|84" ] },
  { club: "Barcelona", season: "2024/25", tier: "legendary", rows: [
    "Wojciech Szczęsny|Poland|GK|82", "Jules Koundé|France|RB,CB|85", "Pau Cubarsí|Spain|CB|84",
    "Iñigo Martínez|Spain|CB|84", "Alejandro Balde|Spain|LB|82", "Frenkie de Jong|Netherlands|CM,CDM|85",
    "Pedri|Spain|CM,CAM|88", "Dani Olmo|Spain|CAM|84", "Lamine Yamal|Spain|RW|89",
    "Robert Lewandowski|Poland|ST|88", "Raphinha|Brazil|LW,RW|88" ] },
  { club: "Real Madrid", season: "2023/24", tier: "legendary", rows: [
    "Andriy Lunin|Ukraine|GK|81", "Dani Carvajal|Spain|RB|85", "Antonio Rüdiger|Germany|CB|86",
    "Nacho Fernández|Spain|CB|82", "Ferland Mendy|France|LB|82", "Aurélien Tchouaméni|France|CDM,CM|84",
    "Toni Kroos|Germany|CM|87", "Federico Valverde|Uruguay|CM|87", "Jude Bellingham|England|CAM,CM|90",
    "Rodrygo|Brazil|RW,LW|86", "Vinícius Júnior|Brazil|LW|91" ] },
  { club: "Atlético Madrid", season: "2020/21", tier: "verygood", rows: [
    "Jan Oblak|Slovenia|GK|91", "Kieran Trippier|England|RB|83", "Stefan Savić|Montenegro|CB|83",
    "José Giménez|Uruguay|CB|84", "Mario Hermoso|Spain|LB,CB|81", "Marcos Llorente|Spain|CM|85",
    "Koke|Spain|CM,CAM|84", "Saúl Ñíguez|Spain|CM,CDM|82", "Yannick Carrasco|Belgium|LW|84",
    "Luis Suárez|Uruguay|ST|87", "Ángel Correa|Argentina|RW,ST|82" ] },
  { club: "Lazio", season: "1999/00", tier: "average", rows: [
    "Angelo Peruzzi|Italy|GK|84", "Paolo Negro|Italy|RB,CB|78", "Alessandro Nesta|Italy|CB|87",
    "Siniša Mihajlović|Serbia|CB,LB|82", "Giuseppe Pancaro|Italy|LB|78", "Diego Simeone|Argentina|CM|83",
    "Matías Almeyda|Argentina|CDM|80", "Juan Sebastián Verón|Argentina|CM,CAM|88", "Pavel Nedvěd|Czech Republic|LM,CAM|87",
    "Marcelo Salas|Chile|ST|85", "Simone Inzaghi|Italy|ST|80" ] },
  { club: "Newcastle United", season: "2022/23", tier: "verygood", rows: [
    "Nick Pope|England|GK|83", "Kieran Trippier|England|RB|83", "Fabian Schär|Switzerland|CB|80",
    "Sven Botman|Netherlands|CB|80", "Dan Burn|England|LB,CB|76", "Bruno Guimarães|Brazil|CM|84",
    "Joelinton|Brazil|CM|81", "Sean Longstaff|England|CM|75", "Miguel Almirón|Paraguay|RW|77",
    "Callum Wilson|England|ST|81", "Allan Saint-Maximin|France|LW|78" ] },
];

export const TEAMS: Team[] = RAW.map((t, ti) => ({
  id: `t${ti}`,
  club: t.club,
  season: t.season,
  tier: t.tier,
  players: t.rows.map((r, pi) => {
    const [name, nation, pos, ovr] = r.split("|");
    return {
      id: `t${ti}p${pi}`,
      name,
      nation,
      positions: normalizePositions(name, pos),
      ovr: Number(ovr),
      club: t.club,
      season: t.season,
    };
  }),
}));