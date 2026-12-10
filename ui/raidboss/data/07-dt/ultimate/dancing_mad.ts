import Conditions from '../../../../../resources/conditions';
import Outputs from '../../../../../resources/outputs';
import { Responses } from '../../../../../resources/responses';
import Util, { DirectionOutput16, Directions } from '../../../../../resources/util';
import ZoneId from '../../../../../resources/zone_id';
import { RaidbossData } from '../../../../../types/data';
import { LocaleText, OutputStrings, TriggerSet } from '../../../../../types/trigger';

// TODO: P2 Old AAAABBBB plan was found at https://raidplan.io/plan/kj2d734d36es2ugs, would like to find replacement
// TODO: P3 Better Blackhole no-config support via debuff tracking?
// TODO: P5 Forsaken tell if a hole was placed in the path?

type Phase = 'p1' | 'p2' | 'p3' | 'p4' | 'p5';
const phases: { [id: string]: Phase } = {
  'C24C': 'p2', // Ultimate Embrace, God Kefka
  'C3F7': 'p3', // Aero III Assault (from Kefka), Chaos and Exdeath
  'C2DC': 'p4', // Kefka Says, Kefka with Chaos and Neo Exdeath
};

const centerX = 100;
const centerY = 100;

type forsakenHeadmarker = 'cone' | 'spread' | 'stack' | 'unknown';
type forsakenHeadmarkerMap = { [key: string]: forsakenHeadmarker };
const forsakenHeadmarkerIdToName: forsakenHeadmarkerMap = {
  '02CB': 'stack',
  '02CD': 'cone',
  '02CC': 'spread',
} as const;

export interface Data extends RaidbossData {
  readonly triggerSetConfig: {
    teleportent: 'clockwise' | 'filipino' | 'none';
    forsaken: 'kroxy-rinon' | 'abba' | 'bowtie' | 'none';
    boa: 'lb3' | 'sg3k' | 'none';
    accretion: 'line' | 'role';
    blackHole: 'dsa' | 'sda' | 'modified' | 'none';
    blackHoleTether: 'true' | 'clock';
    celestriad: 'clockwise' | 'counterclockwise';
  };
  // General
  phase: Phase | 'unknown';
  middleCount: number;
  // Phase 1
  actorPositions: { [id: string]: { x: number; y: number; heading: number } };
  gravenImageCount: number;
  blueTowerIds: string[];
  purpleTowerIds: string[];
  yellowTowerIds: string[];
  eyeTowerIds: string[];
  fakeEyeTowerIds: string[];
  gravenImageTether?:
    | 'pulse'
    | 'gravitas'
    | 'vitrophyre'
    | 'indulgent'
    | 'idyllic'
    | 'unknown';
  fireMarker?: string;
  isFireTrue?: boolean;
  isIceTrue?: boolean;
  isThunderTrue?: boolean;
  waveCannonTargets: string[];
  doubleTroubleTrapTargets: string[];
  myTelePortent1?: 'up' | 'down' | 'right' | 'left';
  myTelePortent2?: 'up' | 'down' | 'right' | 'left';
  isTowerLookAway?: boolean;
  // Phase 2
  pathOfLightCounter: number;
  pathOfLightStackPlayers: string[]; // Quick lookup/listing of players with stacks
  forsakenPlayerHeadmarkers: { [id: string]: forsakenHeadmarker }; // Quickly check player's headmarker
  isForsakenGroupA: boolean; // Quick lookup for group check
  forsakenGroupA: string[]; // List of players in Group A
  forsakenGroupB: string[]; // List of players in Group B
  trineDirNums: number[];
  middleTrineFacing?: 'east' | 'west';
  // Phase 3
  heroDebuff?: 'chaos' | 'exdeath';
  isFireShort?: boolean;
  windCrystalNext: boolean;
  myElement?: 'fire' | 'water';
  myWind?: 'head' | 'tail';
  fireElementPlayers: string[];
  waterElementPlayers: string[];
  fireCrystalDirNum?: number;
  waterCrystalDirNum?: number;
  windCrystalDirNum?: number;
  firstBlasterHdg?: number;
  firstBlasterDirNum?: number;
  blasterRotation?: number;
  kefkaId?: string;
  inLine: { [name: string]: number };
  firstAccretion?: string;
  secondAccretion?: string;
  hadAccretion: boolean;
  blackHoleIdDirNums: { [id: string]: number };
  blackHoleTetherDisable?: boolean;
  kefkaTeleportDirNum?: number;
  nothingnessTracker: number;
  blackHoleTetherDirNums: number[];
  isSecondPuddle: boolean;
  knockDownTarget?: string;
  isKnockDown2: boolean;
  blizzardStarted: boolean;
  // Phase 4
  grandCrossCount: number;
  shortShriekPlayers: string[];
  longShriekPlayers: string[];
  isFirstDebuffShort?: boolean;
  shortForkedPlayers: string[];
  longForkedPlayers: string[];
  shortCompressedPlayers: string[];
  longCompressedPlayers: string[];
  firstShortBombPlayers: string[];
  firstLongBombPlayers: string[];
  secondShortBombPlayers: string[];
  secondLongBombPlayers: string[];
  areFirstDebuffsTrue?: boolean;
  areSecondDebuffsTrue?: boolean;
  areThirdDebuffsTrue?: boolean;
  areFourthDebuffsTrue?: boolean;
  isEntropyTrue?: boolean;
  isFluidTrue?: boolean;
  deathOrField?: 'death' | 'field';
  wound?: 'white' | 'black';
  isThunderChargedTrue?: boolean;
  isBlizzardChargedTrue?: boolean;
  // Phase 5
  repeaterCount: number;
  firstFlood: number[];
  floodRotation?: number;
  orchestraCount: number;
  mySurprise?: 'flare' | 'holy';
  hitByHoly: boolean;
  hitByFlare: boolean;
  myInitialResistance?: 'fire' | 'ice' | 'lightning';
  celestriadDebuffCollect: boolean;
  celestriadTowerSet: number;
  celestriadDirNumToTower: { [dirNum: number]: 'lightning' | 'ice' | 'fire' };
  celestriadTowerToDirNum: { [id: string]: number };
  celestriadLightningTower: number[];
  celestriadIceTower: number[];
  celestriadFireTower: number[];
  forsakenCount: number;
}

const headMarkerData = {
  // Phase 1 Boss
  'fakeFire': '02A1',
  'trueFire': '02A2',
  'fakeIce': '02A3',
  'trueIce': '02A4',
  'fakeThunder': '02A5',
  'trueThunder': '02A6',
  // Phase 1 Players
  'tankbuster': '00DA', // Revolting Ruin III tankbuster
  'dorito': '007F', // spread (real) or stack (fake)
  'stack': '0080', // spread (fake) or stack (real)
  // Phase 1 Tethers
  'imageTether': '002D',
  // Phase 2
  'sharedBuster': '0103', // Ultimate Embrace shared tankbuster
  'stackPath': '02CB', // When standing in Path of Light tower, causes BAC0 Spelldriver (3-person stack)
  'conePath': '02CD', // When standing in Path of Light tower, causes BAC2 Spellwave (cone targetting nearest player)
  'spreadPath': '02CC', // When standing in Path of Light tower, causes BAC1 Spellscatter (small aoe on the player)
  // Phase 3 Tethers
  'exdeathTether': '0040', // Exdeath "pulls energy" from Graven Image with BNpcID 4C31 with BB12 Thunder III
  'blackHoleTether': '0054',
  // Phase 3 Players
  'limitCutBlue1': '0150',
  'limitCutRed2': '0151',
  'limitCutBlue3': '0152',
  'limitCutRed4': '0153',
  'limitCutBlue5': '01B5',
  'limitCutRed6': '01B6',
  'limitCutBlue7': '01B7',
  'limitCutRed8': '01B8',
  'stompStack': '00A1', // This is also used by P5's BB39 Forsaken Bonds
} as const;

const mysteryMagicIceOutputStrings: OutputStrings = {
  trueIce: {
    en: 'Avoid Tell',
    de: 'Anzeige vermeiden',
    fr: 'Évitez l\'indice',
    cn: '躲避扇形',
    ko: '예고 피하기',
  },
  fakeIce: {
    en: 'In Cone',
    de: 'In den Kegel',
    fr: 'Dans le cône',
    cn: '进入扇形',
    ko: '부채꼴 안으로',
  },
};

const mysteryMagicFireOutputStrings: OutputStrings = {
  spread: Outputs.spread,
  stack: {
    en: 'Stack',
    de: 'Stacken',
    fr: 'Packez-vous',
    ja: 'スタック',
    cn: '分摊',
    ko: '쉐어',
    tc: '集合',
  },
};

const mysteryMagicThunderOutputStrings: OutputStrings = {
  trueThunder: {
    en: 'Avoid Tell',
    de: 'Anzeige vermeiden',
    fr: 'Évitez l\'indice',
    cn: '躲避直线',
    ko: '예고 피하기',
  },
  fakeThunder: {
    en: 'In Line',
    de: 'In die Linie',
    fr: 'Dans la ligne',
    cn: '进入直线',
    ko: '직선 안으로',
  },
};

const mysteryMagicIceThunderOutputStrings: OutputStrings = {
  ...mysteryMagicIceOutputStrings,
  ...mysteryMagicThunderOutputStrings,
  trueIceTrueThunder: {
    en: 'Avoid Tells',
    de: 'Anzeigen vermeiden',
    fr: 'Évitez les indices',
    cn: '躲避扇形+直线',
    ko: '예고 다 피하기',
  },
  fakeIceTrueThunder: {
    en: 'Cone (only)',
    de: 'Nur Kegel',
    fr: 'Cône (uniquement)',
    cn: '仅扇形',
    ko: '부채꼴만',
  },
  trueIceFakeThunder: {
    en: 'Line (only)',
    de: 'Nur Linie',
    fr: 'Ligne (uniquement)',
    cn: '仅直线',
    ko: '직선만',
  },
  fakeIceFakeThunder: {
    en: 'Cone + Line',
    de: 'Kegel + Linie',
    fr: 'Cône + Ligne',
    cn: '扇形+直线',
    ko: '부채꼴 + 직선',
  },
};

const mysteryMagicLookOutputStrings: OutputStrings = {
  lookAway: {
    en: 'Look Away From Statue',
    de: 'Von Statue wegschauen',
    fr: 'Ne regardez pas la statue',
    ja: '塔を見ない！',
    cn: '背对神像',
    ko: '시선 피하기',
    tc: '背對神像',
  },
  lookAt: {
    en: 'Look At Statue',
    de: 'Statue anschauen',
    fr: 'Regardez la statue',
    ja: '像を見る！',
    cn: '面对神像',
    ko: '시선 바라보기',
    tc: '面對神像',
  },
};

const trapOutputStrings: OutputStrings = {
  you: {
    en: 'YOU',
    de: 'DIR',
    fr: 'VOUS',
    cn: '你',
    ko: '나',
  },
  knockbackFrom1: {
    en: 'Knockback from ${players}',
    de: 'Rückstoß von ${players}',
    fr: 'Poussée depuis ${players}',
    cn: '被${players}击退',
    ko: '${players}에서 넉백',
  },
  knockbackFrom2: {
    en: 'Knockback from ${players}',
    de: 'Rückstoß von ${players}',
    fr: 'Poussée depuis ${players}',
    cn: '被${players}击退',
    ko: '${players}에서 넉백',
  },
  knockbackFrom3: {
    en: 'Knockback from ${players} => Debuffs',
    de: 'Rückstoß von ${players} => Debuffs',
    fr: 'Poussée depuis ${players} => Debuffs',
    cn: '被${players}击退 => Debuff',
    ko: '${players}에서 넉백 => 디버프',
  },
  knockbackFrom3Sleep: {
    en: 'Knockback from ${players} => Sleep',
    de: 'Rückstoß von ${players} => Schlaf',
    fr: 'Poussée depuis ${players} => Sommeil',
    cn: '被${players}击退 => 睡眠',
    ko: '${players}에서 넉백 => 수면',
  },
  knockbackFrom3Confuse: {
    en: 'Knockback from ${players} => Confuse',
    de: 'Rückstoß von ${players} => Verwirrung',
    fr: 'Poussée depuis ${players} => Confusion',
    cn: '被${players}击退 => 混乱',
    ko: '${players}에서 넉백 => 혼란',
  },
  knockbackFromLater: {
    en: 'Knockback from ${players} (later)',
    de: 'Rückstoß von ${players} (später)',
    fr: 'Poussée depuis ${players} (après)',
    cn: '被${players}击退 (稍后)',
    ko: '${players}에서 넉백 (나중에)',
  },
};

// Get Partner's HeadMarker following HTMR Priority
// Requires data and Forsaken Group
// Will return the forsaken headmarker of partner:
// Tanks + Healers are partners
// Melee DPS + Range/Caster are Partners
// Tanks look for healer as they are left unless healer has it
// Melee DPS look for the Range/Caster as they are left if ranged has it
// Range/Caster looks for existence of a Melee DPS in case there is fake melee
const getHTMRPartnerMarker = (
  data: Data,
  group: string[],
): forsakenHeadmarker => {
  // Healer role should not be parsed with this function
  // as they have highest priority left
  if (data.role === 'healer')
    return 'unknown';

  // Functions for determining party member DPS subroles
  const isRangedDPS = (
    x: string,
  ): boolean => {
    const jobName = data.party.jobName(x);
    if (jobName === undefined)
      return false;
    return Util.isRangedDpsJob(jobName) || Util.isCasterDpsJob(jobName);
  };
  const isMeleeDPS = (
    x: string,
  ): boolean => {
    const jobName = data.party.jobName(x);
    if (jobName === undefined)
      return false;
    return Util.isMeleeDpsJob(jobName);
  };
  // Function to dynamically determine which role to check
  const getRoleFunction = (
    role: string,
  ): (name: string) => boolean => {
    // Only a healer will supercede the tank
    if (role === 'tank')
      return data.party.isHealer.bind(data.party);
    if (Util.isMeleeDpsJob(data.job))
      return isRangedDPS;
    // If we find a melee in our group we are the ranged priority
    // Partner should be a melee dps, for optimal comp
    return isMeleeDPS;
  };
  const playerHeadmarkers = data.forsakenPlayerHeadmarkers;

  // Check each player in the group if they are our partner
  const isMyPartner = getRoleFunction(data.role);
  const member1 = group[0] ?? '';
  const member2 = group[1] ?? '';
  const member3 = group[2] ?? '';
  const partner = isMyPartner(member1)
    ? member1
    : isMyPartner(member2)
    ? member2
    : isMyPartner(member3)
    ? member3
    : 'unknown';

  // Return partner's marker
  return playerHeadmarkers[partner ?? 0] ?? 'unknown';
};

const forsakenOutputStrings: OutputStrings = {
  spreadBowtie: Outputs.spread,
  tower: Outputs.getTowers,
  leftTower: {
    en: 'Left Tower',
    de: 'Linker Turm',
    fr: 'Tour gauche',
    cn: '踩左塔',
    ko: '왼쪽 탑',
  },
  rightTower: {
    en: 'Right Tower',
    de: 'Rechter Turm',
    fr: 'Tour droite',
    cn: '踩右塔',
    ko: '오른쪽 탑',
  },
  towerOrBeNear: { // Used in even towers with no strategy
    en: '${tower} / ${near}',
    de: '${tower} / ${near}',
    cn: '${tower} / ${near}',
    ko: '${tower} / ${near}',
  },
  avoid: {
    en: 'Avoid towers',
    de: 'Türme vermeiden',
    fr: 'Évitez les tours',
    ja: '塔回避',
    cn: '远离塔',
    ko: '탑 피하기',
    tc: '遠離塔',
  },
  outOfHitbox: Outputs.outOfHitbox,
  innerHitbox: {
    en: 'Inner Hitbox',
    de: 'Hitbox innen',
    fr: 'Hitbox intérieure',
    cn: '目标圈内环',
    ko: '안쪽 히트박스',
  },
  outerHitbox: {
    en: 'Outer Hitbox',
    de: 'Hitbox außen',
    fr: 'Hitbox extérieure',
    cn: '目标圈外环',
    ko: '바깥쪽 히트박스',
  },
  cone: {
    en: 'Cone on YOU',
    de: 'Kegel auf DIR',
    fr: 'Cône sur VOUS',
    cn: '扇形点名',
    ko: '나에게 부채꼴',
  },
  spread: {
    en: 'Spread on YOU',
    de: 'Verteilen auf DIR',
    fr: 'Dispersion sur VOUS',
    cn: '分散点名',
    ko: '나에게 산개징',
  },
  stack: Outputs.stackOnYou,
  num: {
    en: '${num}: ',
    de: '${num}: ',
    fr: '${num}: ',
    ja: '${num}: ',
    cn: '${num}: ',
    ko: '${num}: ',
    tc: '${num}: ',
  },
  you: {
    en: 'YOU',
    de: 'DIR',
    fr: 'VOUS',
    cn: '你',
    ko: '나',
  },
  beNear: {
    en: 'Be Near',
    de: 'Sei Nahe',
    fr: 'Restez proche',
    cn: '站近',
    ko: '가까이 있기',
  },
  beFar: {
    en: 'Be Far',
    de: 'Sei Fern',
    fr: 'Restez loin',
    cn: '站远',
    ko: '멀리 있기',
  },
  stackOnYou: Outputs.stackOnYou,
  stackOnYouLocation: { // Used only in first tower
    en: '${stack} ${location}',
    de: '${stack} ${location}',
    cn: '${stack} ${location}',
    ko: '${stack} ${location}',
  },
  stackOnPlayer: { // Used only in first tower (role-based)
    en: 'Stack is on ${player}',
    de: 'Sammeln auf ${player}',
    cn: '分摊点${player}',
    ko: '${player}에게 쉐어',
  },
  stacksOnPlayers: {
    en: 'Stacks on ${players}',
    de: 'Sammeln auf ${players}',
    fr: 'Packages sur ${players}',
    cn: '分摊点${players}',
    ko: '${players}에게 쉐어',
  },
  stacksOnPlayersTower: { // Used after first tower for when partner couldn't be found or none config
    en: '${num}${stack} + ${tower}',
    de: '${num}${stack} + ${tower}',
    cn: '${num}${stack} + ${tower}',
    ko: '${num}${stack} + ${tower}',
  },
  stackOnYouTower: { // Used in first tower only
    en: '${num}${tower} + ${marker}',
    de: '${num}${tower} + ${marker}',
    cn: '${num}${tower} + ${marker}',
    ko: '${num}${tower} + ${marker}',
  },
  markerOnYouStacksOnPlayers: { // Used only for first tower
    en: '${num}${marker} + ${stacks}',
    de: '${num}${marker} + ${stacks}',
    cn: '${num}${marker} + ${stacks}',
    ko: '${num}${marker} + ${stacks}',
  },
  markerOnYouTowerOdds: { // Used for Odd Towers (excluding first set)
    en: '${num}${marker} + ${tower} + ${nearfar}',
    de: '${num}${marker} + ${tower} + ${nearfar}',
    cn: '${num}${marker} + ${tower} + ${nearfar}',
    ko: '${num}${marker} + ${tower} + ${nearfar}',
  },
  markerOnYouTowerEvens: { // Used for Cones + Spreads (no stacks taking the towers)
    en: '${num}${marker} + ${tower} + ${nearfar}',
    de: '${num}${marker} + ${tower} + ${nearfar}',
    cn: '${num}${marker} + ${tower} + ${nearfar}',
    ko: '${num}${marker} + ${tower} + ${nearfar}',
  },
  baitLeftConeOutOdds: {
    en: '${num}Bait Left Cone Out',
    de: '${num}Linken Kegel nach außen ködern',
    fr: '${num}Attirez le cône gauche à l\'extérieur',
    cn: '${num}左扇形向外引导',
    ko: '${num}왼쪽 부채꼴 바깥으로 유도',
  },
  baitLeftConeLeftEvens: {
    en: '${num}Bait Left Cone Left',
    de: '${num}Linken Kegel links ködern',
    fr: '${num}Attirez le cône gauche à gauche',
    cn: '${num}左扇形向左引导',
    ko: '${num}왼쪽 부채꼴 왼쪽으로 유도',
  },
  leftStack: {
    en: '${num}Left Stack',
    de: '${num}Links sammeln',
    fr: '${num}Package gauche',
    cn: '${num}左分摊',
    ko: '${num}왼쪽 쉐어',
  },
  rightStack: {
    en: '${num}Right Stack',
    de: '${num}Rechts sammeln',
    fr: '${num}Package droite',
    cn: '${num}右分摊',
    ko: '${num}오른쪽 쉐어',
  },
  bait: {
    en: '${num}Bait Cone Right or Clone Near',
    de: '${num}Kegel rechts oder Klon nah ködern',
    fr: '${num}Attirez le cône à droite ou le clone proche',
    cn: '${num}向右引导扇形或靠近分身',
    ko: '${num}오른쪽 부채꼴 유도 또는 분신 유도',
  },
  baitConeFromPlayer: {
    en: 'Bait Cone from ${player}',
    de: 'Kegel von ${player} ködern',
    fr: 'Attirez le cône depuis ${player}',
    cn: '引导${player}的扇形',
    ko: '${player}의 부채꼴 유도',
  },
  spreadWithPlayer: {
    en: 'Spread with ${player}',
    de: 'Mit ${player} verteilen',
    fr: 'Dispersion avec ${player}',
    cn: '与${player}分散',
    ko: '${player}와 산개',
  },
  baitCloneOppositeTowers: {
    en: '${num}Bait Clone Opposite Towers Near',
    de: '${num}Klon gegenüber der Türme nah ködern',
    fr: '${num}Attirez le clone à l\'opposé des tours, proche',
    cn: '${num}靠近引导塔对面分身',
    ko: '${num}탑 반대쪽에서 분신 가까이 유도',
  },
  mechsBowtie: {
    en: '${num}${mech1} + ${mech2}',
    de: '${num}${mech1} + ${mech2}',
    fr: '${num}${mech1} + ${mech2}',
    cn: '${num}${mech1} + ${mech2}',
    ko: '${num}${mech1} + ${mech2}',
  },
  mechs3Bowtie: {
    en: '${num}${mech1} + ${mech2} + ${mech3}',
    de: '${num}${mech1} + ${mech2} + ${mech3}',
    fr: '${num}${mech1} + ${mech2} + ${mech3}',
    cn: '${num}${mech1} + ${mech2} + ${mech3}',
    ko: '${num}${mech1} + ${mech2} + ${mech3}',
  },
  numBeNearSpreadBowtie: {
    en: '${num}${near} + ${spread}',
    de: '${num}${near} + ${spread}',
    fr: '${num}${near} + ${spread}',
    cn: '${num}${near} + ${spread}',
    ko: '${num}${near} + ${spread}',
  },
  baitLeftConeOutBowtie: {
    en: '${num}Bait Left Cone Out',
    de: '${num}Linken Kegel nach außen ködern',
    fr: '${num}Attirez le cône gauche à l\'extérieur',
    cn: '${num}左扇形向外引导',
    ko: '${num}왼쪽 부채꼴 바깥으로 유도',
  },
  baitLeftConeLeftBowtie: {
    en: '${num}Bait Left Cone Left',
    de: '${num}Linken Kegel links ködern',
    fr: '${num}Attirez le cône gauche à gauche',
    cn: '${num}左扇形向左引导',
    ko: '${num}왼쪽 부채꼴 왼쪽으로 유도',
  },
  getHitBySpreadRightBowtie: { // Used only in 5th tower for AAAABBBB
    en: '${num}Get Right + Hit by Spread',
    de: '${num}Nach rechts + Vom Verteilen treffen lassen',
    cn: '${num}向右+吃分散',
    ko: '${num}오른쪽으로 + 산개징 맞기',
  },
  spreadTowersBowtie: { // Used only in last tower for AAAABBBB
    en: '${num}${tower} + ${spread}',
    de: '${num}${tower} + ${spread}',
    cn: '${num}${tower} + ${spread}',
    ko: '${num}${tower} + ${spread}',
  },
  markerOnYouNoStrategy: { // Odd Towers
    en: '${num}${marker}',
    de: '${num}${marker}',
    cn: '${num}${marker}',
    ko: '${num}${marker}',
  },
  mechsNoStrategy: {
    en: '${num}${marker} + ${mechs}',
    de: '${num}${marker} + ${mechs}',
    fr: '${num}${marker} + ${mechs}',
    cn: '${num}${marker} + ${mechs}',
    ko: '${num}${marker} + ${mechs}',
  },
  baitNoStrategy: { // No marker and no strategy was selected
    en: '${num}Bait Cone or Clone Near',
    de: '${num}Kegel oder Klon nah ködern',
    cn: '${num}引导扇形或靠近分身',
    ko: '${num}부채꼴 유도 또는 분신 유도',
  },
  baitConeOrStackNoStrategy: {
    en: '${num}Bait Cone or Stack',
    de: '${num}Kegel ködern oder stacken',
    fr: '${num}Attirez le cône ou package',
    cn: '${num}引导扇形或分摊',
    ko: '${num}부채꼴 유도 또는 쉐어',
  },
};

const exdeathLocaleNames: LocaleText = {
  en: 'Exdeath',
  de: 'Exdeath',
  fr: 'Exdeath',
  ja: 'エクスデス',
  cn: '艾克斯迪司',
  ko: '엑스데스',
  tc: '艾克斯迪司',
};

const chaosLocaleNames: LocaleText = {
  en: 'Chaos',
  de: 'Chaos',
  fr: 'Chaos',
  ja: 'カオス',
  cn: '卡奥斯',
  ko: '카오스',
  tc: '卡奧斯',
};

const boaOutputStrings: OutputStrings = {
  ...Directions.outputStringsIntercardDir,
  in: Outputs.in,
  out: Outputs.out,
  moveBossThenMech: {
    en: 'Move ${boss} => ${mech}',
    de: 'Bewege ${boss} => ${mech}',
    fr: 'Déplacez ${boss} => ${mech}',
    cn: '向 ${boss} 移动 => ${mech}',
    ko: '${boss} 이동 => ${mech}',
  },
  exdeathMiddle: {
    en: '${exdeath} Middle',
    de: '${exdeath} Mitte',
    fr: '${exdeath} au milieu',
    cn: '${exdeath} 中间',
    ko: '${exdeath} 중앙',
  },
  chaosDir: {
    en: '${chaos} to ${dir}',
    de: '${chaos} nach ${dir}',
    fr: '${chaos} vers ${dir}',
    cn: '${chaos} 向 ${dir}',
    ko: '${chaos} ${dir}으로',
  },
  moveExdeathThenMech: {
    en: 'Move ${exdeath} to ${long} => ${mech}',
    de: '${exdeath} nach ${long} => ${mech}',
    fr: 'Déplacez ${exdeath} vers ${long} => ${mech}',
    cn: '向 ${exdeath} 移动 ${long} => ${mech}',
    ko: '${exdeath} ${long}쪽 이동 => ${mech}',
  },
  crystals: {
    en: '${short} => ${long} => ${wind} (later)',
    de: '${short} => ${long} => ${wind} (später)',
    fr: '${short} => ${long} => ${wind} (après)',
    cn: '${short} => ${long} => ${wind} (稍后)',
    ko: '${short} => ${long} => ${wind} (나중)',
  },
  shortLongCrystals: {
    en: '${short} => ${long}',
    de: '${short} => ${long}',
    fr: '${short} => ${long}',
    cn: '${short} => ${long}',
    ko: '${short} => ${long}',
  },
  crystalsMech: {
    en: '${crystals}; ${mech}',
    de: '${crystals}; ${mech}',
    fr: '${crystals} ; ${mech}',
    cn: '${crystals}; ${mech}',
    ko: '${crystals}; ${mech}',
  },
  fire: {
    en: 'Fire ${dir}',
    de: 'Feuer ${dir}',
    fr: 'Feu ${dir}',
    cn: '火 ${dir}',
    ko: '불 ${dir}',
  },
  water: {
    en: 'Water ${dir}',
    de: 'Wasser ${dir}',
    fr: 'Eau ${dir}',
    cn: '水 ${dir}',
    ko: '물 ${dir}',
  },
  wind: {
    en: 'Wind ${dir}',
    de: 'Wind ${dir}',
    fr: 'Vent ${dir}',
    cn: '风 ${dir}',
    ko: '바람 ${dir}',
  },
  tail: {
    en: 'Face ${name}',
    de: 'Zu ${name} schauen',
    fr: 'Faites face à ${name}',
    cn: '面向 ${name}',
    ko: '${name} 바라보기',
  },
  head: Outputs.lookAwayFromTarget,
  you: {
    en: 'YOU',
    de: 'DIR',
    fr: 'VOUS',
    cn: '你',
    ko: '나',
  },
  baitFireDonut: {
    en: 'Bait Fire Donut',
    de: 'Feuer-Donut ködern',
    fr: 'Attirez le donut de feu',
    cn: '引导火月环',
    ko: '불 도넛 유도',
  },
  baitWaterAoe: {
    en: 'Bait Water AOE',
    de: 'Wasser-AOE ködern',
    fr: 'Attirez l\'AoE d\'eau',
    cn: '引导水AOE',
    ko: '물 장판 유도',
  },
  baitCrystal: {
    en: 'Bait ${crystal} ${inout}',
    de: '${crystal} ${inout} ködern',
    fr: 'Attirez ${crystal} ${inout}',
    cn: '引导 ${crystal} ${inout}',
    ko: '${crystal} ${inout} 유도',
  },
  fireOnPlayersCrystalDirNum: {
    en: '${spread}/${dir} => ${bait}',
    de: '${spread}/${dir} => ${bait}',
    fr: '${spread}/${dir} => ${bait}',
    cn: '${spread}/${dir} => ${bait}',
    ko: '${spread}/${dir} => ${bait}',
  },
  fireOnPlayers: {
    en: 'Spread on ${players}',
    de: 'Spread auf ${players}',
    fr: 'Dispersion sur ${players}',
    cn: '分散点 ${players}',
    ko: '${players}에게 산개징',
  },
  waterOnPlayersCrystalDirNum: {
    en: '${donut}/${dir} => ${bait}',
    de: '${donut}/${dir} => ${bait}',
    fr: '${donut}/${dir} => ${bait}',
    cn: '${donut}/${dir} => ${bait}',
    ko: '${donut}/${dir} => ${bait}',
  },
  waterOnPlayers: {
    en: 'Donut on ${players}',
    de: 'Donut auf ${players}',
    fr: 'Donut sur ${players}',
    cn: '月环点 ${players}',
    ko: '${players}에게 도넛징',
  },
  mechThenMech: {
    en: '${mech1} => ${mech2}',
    de: '${mech1} => ${mech2}',
    fr: '${mech1} => ${mech2}',
    cn: '${mech1} => ${mech2}',
    ko: '${mech1} => ${mech2}',
  },
  getMiddleNearPlayer: {
    en: 'Get Middle Near ${player}',
    de: 'Mitte nahe ${player}',
    fr: 'Allez au milieu près de ${player}',
    cn: '去中间靠近 ${player}',
    ko: '${player} 근처 중앙으로',
  },
  getHitByDonut: Outputs.goIntoMiddle,
  knockbackToDir: {
    en: 'Knockback to ${dir} ${facing}',
    de: 'Rückstoß nach ${dir} ${facing}',
    fr: 'Poussée vers ${dir} ${facing}',
    cn: '向 ${dir} 击退 ${facing}',
    ko: '${dir}으로 넉백 ${facing}',
  },
  beNearWind: {
    en: 'Be Near ${dir}',
    de: 'Nahe ${dir}',
    fr: 'Restez proche ${dir}',
    cn: '靠近 ${dir}',
    ko: '${dir} 근처로',
  },
  stackPartner: Outputs.stackPartner,
  donutLater: {
    en: 'Donut (later)',
    de: 'Donut (später)',
    fr: 'Donut (après)',
    cn: '月环 (稍后)',
    ko: '도넛 (나중)',
  },
  roleStacks: {
    en: 'Role Stacks',
    de: 'Rollengruppe sammeln',
    fr: 'Package par rôle',
    cn: '职能分摊',
    ko: '역할별 쉐어',
    tc: '職能分攤',
  },
  beNearExdeath: {
    en: 'Be Near ${name}',
    de: 'Nahe ${name}',
    fr: 'Restez proche de ${name}',
    cn: '靠近 ${name}',
    ko: '${name} 근처로',
  },
  baitJump: {
    en: 'Bait Jump',
    de: 'Sprung ködern',
    fr: 'Attirez le saut',
    cn: '引导跳',
    ko: '점프 유도',
  },
};

// Used to return clockwise from Kefka ordering of Black Hole Tethers
const getCWOrderFromN = (
  n: number,
  dirNums: number[],
): number[] => {
  // Calculate distance from cardinal
  const getCWDistance = (start: number, end: number): number => {
    const diff = end - start;
    return diff < 0 ? diff + 4 : diff;
  };

  return [...dirNums].sort((a, b) => {
    return getCWDistance(n, a) - getCWDistance(n, b);
  });
};

const blackHoleOutputStrings: OutputStrings = {
  ...Directions.outputStringsCardinalDir,
  num: {
    en: '${num}: ',
    de: '${num}: ',
    fr: '${num}: ',
    ja: '${num}: ',
    cn: '${num}: ',
    ko: '${num}: ',
    tc: '${num}: ',
  },
  nothing: {
    en: '${num}',
    de: '${num}',
    fr: '${num}',
    ja: '${num}',
    cn: '${num}',
    ko: '${num}',
    tc: '${num}',
  },
  getDirTether: {
    en: '${num}Get ${dir} Tether',
    de: '${num}Nimm ${dir} Verbindung',
    fr: '${num}Prenez le lien ${dir}',
    cn: '${num} 接 ${dir} 线',
    ko: '${num}${dir} 선 가져오기',
  },
  getDirTethers: {
    en: '${num}Get ${dir1}/${dir2} Tethers',
    de: '${num} Nimm ${dir1}/${dir2} Verbindungen',
    fr: '${num}Prenez les liens ${dir1}/${dir2}',
    cn: '${num} 接 ${dir1}/${dir2} 线',
    ko: '${num}${dir1}/${dir2} 선 가져오기',
  },
  getBothTethers: { // Instead of Clockwise 1/Clockwise 2
    en: '${num}Get Both Tethers',
    de: '${num}Nimm Beide Verbindungen',
    cn: '${num} 接两条线',
    ko: '${num}선 둘 다 가져오기',
  },
  keepTether: {
    en: '${num}Keep Tether',
    de: '${num} Verbindung behalten',
    fr: '${num}Gardez le lien',
    cn: '${num} 保持线',
    ko: '${num}선 유지',
  },
  passTether: {
    en: '${num}Pass Tether',
    de: '${num} Verbindung weitergeben',
    fr: '${num}Passez le lien',
    cn: '${num} 传递线',
    ko: '${num}선 넘기기',
  },
  clockwiseOne: {
    en: 'Clockwise 1',
    de: 'Im Uhrzeigersinn 1',
    fr: 'Sens horaire 1',
    cn: '顺时针 1',
    ko: '시계방향 1',
  },
  clockwiseTwo: {
    en: 'Clockwise 2',
    de: 'Im Uhrzeigersinn 2',
    fr: 'Sens horaire 2',
    cn: '顺时针 2',
    ko: '시계방향 2',
  },
  clockwiseThree: { // Player could change this to CCW 1
    en: 'Clockwise 3',
    de: 'Im Uhrzeigersinn 3',
    fr: 'Sens horaire 3',
    cn: '顺时针 3',
    ko: '시계방향 3',
  },
  middleThenGetDirTether: {
    en: '${num}Middle => Get ${dir} Tether',
    de: '${num}Mitte => Nimm ${dir} Verbindung',
    fr: '${num}Milieu => Prenez le lien ${dir}',
    cn: '${num} 中间 => 接 ${dir} 线',
    ko: '${num}중앙 => ${dir} 선 가져오기',
  },
  middleThenGetDirTethers: {
    en: '${num}Middle => Get ${dir1}/${dir2} Tethers',
    de: '${num}Mitte => Nimm ${dir1}/${dir2} Verbindungen',
    fr: '${num}Milieu => Prenez les liens ${dir1}/${dir2}',
    cn: '${num} 中间 => 接 ${dir1}/${dir2} 线',
    ko: '${num}중앙 => ${dir1}/${dir2} 선 가져오기',
  },
  middleThenGetBothTethers: {
    en: '${num}Middle => Get Both Tethers',
    de: '${num}Mitte => Nimm Beide Verbindungen',
    fr: '${num}Milieu => Prenez les deux liens',
    cn: '${num} 中间 => 接两条线',
    ko: '${num}중앙 => 선 둘 다 가져오기',
  },
  oneBlackHole: {
    en: '${num}${dir}',
    de: '${num}${dir}',
    fr: '${num}${dir}',
    cn: '${num}${dir}',
    ko: '${num}${dir}',
  },
  twoBlackHoles: {
    en: '${num}${dir1}/${dir2}',
    de: '${num}${dir1}/${dir2}',
    fr: '${num}${dir1}/${dir2}',
    cn: '${num}${dir1}/${dir2}',
    ko: '${num}${dir1}/${dir2}',
  },
  threeBlackHoles: {
    en: '${num}${dir1}/${dir2}/${dir3}',
    de: '${num}${dir1}/${dir2}/${dir3}',
    fr: '${num}${dir1}/${dir2}/${dir3}',
    cn: '${num}${dir1}/${dir2}/${dir3}',
    ko: '${num}${dir1}/${dir2}/${dir3}',
  },
};

const forsakenP5OutputStrings: OutputStrings = {
  num: {
    en: '${num}',
    de: '${num}',
    fr: '${num}',
    ja: '${num}',
    cn: '${num}',
    ko: '${num}',
    tc: '${num}',
  },
  numMech: {
    en: '${num}: ${mech}',
  },
};

const triggerSet: TriggerSet<Data> = {
  id: 'DancingMadUltimate',
  zoneId: ZoneId.DancingMadUltimate,
  config: [
    {
      id: 'teleportent',
      comment: {
        en:
          `Outputs up to 12 locations to drop first arrow. Second call will be relative to first<br />
          Clockwise: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          Filipino Box: <a href="https://raidplan.io/plan/5rf2uhud5ztsbud5" target="_blank">Raidplan</a><br />`,
        de:
          `Gibt bis zu 12 Positionen zum Ablegen des ersten Pfeils aus. Der zweite Ausruf bezieht sich auf den ersten.<br />
          Im Uhrzeigersinn: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          Filipino Box: <a href="https://raidplan.io/plan/5rf2uhud5ztsbud5" target="_blank">Raidplan</a><br />`,
        fr:
          `Annonce jusqu'à 12 positions pour déposer la première flèche. Le second appel sera relatif au premier<br />
          Sens horaire : <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          Filipino Box: <a href="https://raidplan.io/plan/5rf2uhud5ztsbud5" target="_blank">Raidplan</a><br />`,
        cn: `输出最多12个首个箭头放置的位置。第二次将相对于首个位置播报<br />
          顺时针: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          Filipino Box: <a href="https://raidplan.io/plan/5rf2uhud5ztsbud5" target="_blank">Raidplan</a><br />`,
        ko: `최대 12곳의 후보 장소 중에서 첫 번째 화살표를 설치할 위치를 알립니다. 두 번째 호출은 첫 번째 위치를 기준으로 합니다.<br />
          시계 방향: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          Filipino Box: <a href="https://raidplan.io/plan/5rf2uhud5ztsbud5" target="_blank">Raidplan</a><br />`,
      },
      name: {
        en: 'P1 Graven Image 3 Tele-Portent Strategy',
        de: 'P1 Göttliche Statue 3 Tückischer Teleport Strategie',
        fr: 'Stratégie P1 Statue divine 3 Téléportation perfide',
        cn: 'P1众神之像3传送策略',
        ko: '1페이즈 신들의 상 3 텔레포 전략',
      },
      type: 'select',
      options: {
        en: {
          'Clockwise Big Box': 'clockwise',
          'Filipino Box (Intercardinals)': 'filipino',
          'Call Debuffs only': 'none',
        },
        de: {
          'Uhrzeigersinn um die Arena plazieren.': 'clockwise',
          'Pfeile in 4 kleinen Boxen in den interkardinalen plazieren': 'filipino',
          'Nur Debuffs nennen': 'none',
        },
        cn: {
          '顺时针大圈': 'clockwise',
          'Filipino Box (对角)': 'filipino',
          '仅报Debuff': 'none',
        },
        ko: {
          '시계 방향 큰 네모': 'clockwise',
          'Filipino Box (대각선)': 'filipino',
          '디버프만 알림': 'none',
        },
      },
      default: 'none',
    },
    {
      id: 'forsaken',
      comment: {
        en: `There should be two groups of four players, choose tower soak order<br />
          Kroxy-Rinon 3/4/1: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          Modified ABBA: <a href="https://raidplan.io/plan/b5tgewax4kb746sf" target="_blank">Raidplan</a><br />
          Bowtie AAAABBBB 4/4: Using same priority as the kroxy-rinon. (Will require Tank LB3)<br />
          Default will be Cones + Support Stack Left and Spread + DPS Stack Right, relative towers to facing in`,
        de:
          `Es sollten zwei Gruppen mit je vier Spielern gebildet werden; wählt die Reihenfolge für das Abwehren der Türme.
          Kroxy-Rinon 3/4/1: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br \>
          Modified ABBA: <a href="https://raidplan.io/plan/b5tgewax4kb746sf" target="_blank">Raidplan</a><br \>
          Bowtie: <a href="https://raidplan.io/plan/kj2d734d36es2ugs" target="_blank">Raidplan</a> (Erfordert Tank LB3)<br \>
          Generell gilt: Kegel + Support-Stack links und Verteilen + DPS-Stack rechts, relativ zu den Türmen, in deren Richtung man blickt.`,
        fr:
          `Il doit y avoir deux groupes de quatre joueurs, choisissez l'ordre de prise des tours<br />
          Kroxy-Rinon 3/4/1: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          ABBA modifié : <a href="https://raidplan.io/plan/b5tgewax4kb746sf" target="_blank">Raidplan</a><br />
          Bowtie AAAABBBB 4/4 : utilise la même priorité que Kroxy-Rinon. (Nécessite la LB3 Tank)<br />
          Par défaut : Cônes + Package Support à gauche et Dispersion + Package DPS à droite, tours relatives à l'orientation vers l'intérieur`,
        cn: `玩家分为两个四人小组，选择踩塔顺序<br />
          Kroxy-Rinon 3/4/1: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          改良 ABBA: <a href="https://raidplan.io/plan/b5tgewax4kb746sf" target="_blank">Raidplan</a><br />
          Bowtie AAAABBBB 4/4: 使用与kroxy-rinon相同的优先级(需要坦克 LB3)<br />
          默认设置为:扇形+支援职业分摊左塔,分散+DPS 分摊右塔(相对塔面向内)`,
        ko: `4명씩 두 그룹으로 나눠 순서를 정해 탑을 처리합니다.<br />
          Kroxy-Rinon 3/4/1: <a href="https://pastebin.com/7fs57PyQ" target="_blank">Kefka Bin</a><br />
          변형 ABBA: <a href="https://raidplan.io/plan/b5tgewax4kb746sf" target="_blank">Raidplan</a><br />
          Bowtie AAAABBBB 4/4: kroxy-rinon과 같은 우선순위를 사용합니다. (3단 탱리밋 필요)<br />
          기본값은 바라보는 방향 기준으로 부채꼴 + 탱힐 쉐어 왼쪽, 산개 + 딜러 쉐어 오른쪽입니다.`,
      },
      name: {
        en: 'P2 Forsaken Strategy',
        de: 'P2 Verloren Strategie',
        fr: 'Stratégie P2 Cataclysme',
        cn: 'P2遗弃末世策略',
        ko: '2페이즈 행방불명 전략',
      },
      type: 'select',
      options: {
        en: {
          'AAABBBBA (3/4/1), Kroxy-Rinon': 'kroxy-rinon',
          'ABBAABBA (1/2/2/2/1), Modified': 'abba',
          'AAAABBBB (4/4), Bowtie': 'bowtie',
          'Generic Calls': 'none',
        },
        de: {
          'AAABBBBA (3/4/1), Kroxy-Rinon': 'kroxy-rinon',
          'ABBAABBA (1/2/2/2/1) Modified': 'abba',
          'AAAABBBB (4/4) Bowtie': 'bowtie',
          'Generischer Ausruf.': 'none',
        },
        cn: {
          'AAABBBBA (3/4/1), Kroxy-Rinon': 'kroxy-rinon',
          'ABBAABBA (1/2/2/2/1), 改良': 'abba',
          'AAAABBBB (4/4), Bowtie': 'bowtie',
          '通用报点': 'none',
        },
        ko: {
          'AAABBBBA (3/4/1), Kroxy-Rinon': 'kroxy-rinon',
          'ABBAABBA (1/2/2/2/1), 변형': 'abba',
          'AAAABBBB (4/4), Bowtie': 'bowtie',
          '기본값': 'none',
        },
      },
      default: 'none',
    },
    {
      id: 'boa',
      comment: {
        en:
          `Tank LB3: Ranged players bait Short => Long Crystal, party resolves debuffs at Wind Crystal. Role stack the wind baits after Vacuum Wave<br />
        Entropy/Dynamic Fluid Bait (Default): Follows <a href="https://raidplan.io/plan/9assfrb4fcvwat9e" target="_blank">SG3K Raidplan</a>: Entropy/Fluid bait their crystals and get hit by crystal's aoe<br />
        None: Only calls debuffs and locations`,
        de:
          `Tank-LB3: Fernkämpfer ködern kurzer => langer Kristall, die Gruppe löst die Debuffs am Windkristall. Rollen-Stacks für die Windköder nach Vacuum Wave.<br />
        Entropie-/Dynamic-Fluid-Köder (Standard): Folgt dem <a href="https://raidplan.io/plan/9assfrb4fcvwat9e" target="_blank">SG3K-Raidplan</a>: Entropie/Fluid ködern ihre Kristalle und lassen sich von deren AoE treffen.<br />
        Keine: Nennt nur Debuffs und Positionen.`,
        fr:
          `LB3 Tank : les joueurs à distance attirent le cristal court => long, le groupe résout les debuffs au cristal de Vent. Package par rôle des appâts de vent après Vague de vide<br />
        Attirer Entropie/Eaux du chaos (par défaut) : suit le <a href="https://raidplan.io/plan/9assfrb4fcvwat9e" target="_blank">SG3K Raidplan</a>: Entropie/Eaux du chaos attirent leurs cristaux et sont touchés par l'AoE du cristal<br />
        Aucun : annonce uniquement les debuffs et les positions`,
        cn: `坦克 LB3: 远程玩家诱导短 => 长水晶，小队在风水晶处理debuff。真空波动画后按职能分摊风诱导。<br />
        混沌涡旋/混沌之水诱导(默认): 遵循 <a href="https://raidplan.io/plan/9assfrb4fcvwat9e" target="_blank">SG3K Raidplan</a>: 混沌涡旋/混沌之水各自水晶诱导并吃水晶AOE<br />
        无: 仅播报debuff和位置。`,
        ko:
          `탱커 3단 리밋: 원거리 직업이 짧은 수정 => 긴 수정을 유도하고, 본대는 바람 수정에서 디버프를 처리합니다. 진공파 이후 바람 유도는 역할별 쉐어로 처리합니다.<br />
        불/물 유도 (기본값): <a href="https://raidplan.io/plan/9assfrb4fcvwat9e" target="_blank">SG3K 레이드플랜</a>을 따릅니다. 불/물 대상자가 각 수정을 유도하고 수정 장판에 맞습니다.<br />
        없음: 디버프와 위치만 알립니다.`,
      },
      name: {
        en: 'P3 Bowels of Agony Strategy',
        de: 'P3 Strategie für Quälende Eingeweide',
        fr: 'Stratégie P3 Entrailles de l\'agonie',
        cn: 'P3 深层痛楚策略',
        ko: '3페이즈 고통의 심핵 전략',
      },
      type: 'select',
      options: {
        en: {
          'Tank LB3': 'lb3',
          'Entropy/Dynamic Fluid Bait': 'sg3k',
          'Generic Calls': 'none',
        },
        de: {
          'Tank-LB3': 'lb3',
          'Entropie-/Dynamic-Fluid-Köder': 'sg3k',
          'Generische Ausrufe': 'none',
        },
        cn: {
          '坦克 LB3': 'lb3',
          '混沌涡旋/混沌之水诱导': 'sg3k',
          '通用播报': 'none',
        },
        ko: {
          '탱커 3단 리밋': 'lb3',
          '불/물 유도': 'sg3k',
          '기본 알림': 'none',
        },
      },
      default: 'sg3k',
    },
    {
      id: 'accretion',
      comment: {
        en: `Order in which players will be told to heal for resolving Accretion debuffs`,
        de: `Reihenfolge, in der Spieler zum Heilen der Chaossumpf-Debuffs aufgefordert werden`,
        fr:
          `Ordre dans lequel les joueurs devront se soigner pour résoudre les debuffs Bourbier du chaos`,
        cn: `处理泥土 debuffs 时提示玩家治疗的顺序`,
        ko: `혼돈의 진흙 디버프를 처리하기 위해 회복할 플레이어 순서입니다.`,
      },
      name: {
        en: 'P3 Accretion Heal Order',
        de: 'P3 Chaossumpf-Heilreihenfolge',
        fr: 'Ordre de soin P3 Bourbier du chaos',
        cn: 'P3 泥土治疗顺序',
        ko: '3페이즈 혼돈의 진흙 회복 순서',
      },
      type: 'select',
      options: {
        en: {
          'First In Line => Second In Line': 'line',
          'Healer => DPS': 'role',
        },
        de: {
          'Erste Reihe => Zweite Reihe': 'line',
          'Heiler => DPS': 'role',
        },
        cn: {
          '第一行 => 第二行': 'line',
          '治疗 => DPS': 'role',
        },
        ko: {
          '첫 번째 줄 => 두 번째 줄': 'line',
          '힐러 => 딜러': 'role',
        },
      },
      default: 'role',
    },
    {
      id: 'blackHole',
      comment: {
        en:
          `Tether priority configured relative to Kefka: DPS CW, Support 2nd CW, Accretion 3rd CW<br />
        D>S>A: #1 DPS, #1 Support, #1 Accretion, #2 DPS, #2 Support, #2 Accretion, #3 DPS, #3 Support<br />
        S>D>A: #1 Support, #1 DPS, #1 Accretion, #2 Support, #2 DPS, #2 Accretion, #3 Support, #3 DPS<br />
        D>S>A Double Tether: BH1 & BH 4 only 1 person grab tethers. BH1 #1 Support, #1 DPS; BH4 #3 Support, #3 DPS<br />
        Generic: Calls the Nothingness set number and tether directions in CW order from Kefka`,
        de:
          `Verbindungspriorität relativ zu Kefka: DPS im Uhrzeigersinn, Support an zweiter Stelle, Chaossumpf an dritter Stelle.<br />
        D>S>A: #1 DPS, #1 Support, #1 Chaossumpf, #2 DPS, #2 Support, #2 Chaossumpf, #3 DPS, #3 Support<br />
        S>D>A: #1 Support, #1 DPS, #1 Chaossumpf, #2 Support, #2 DPS, #2 Chaossumpf, #3 Support, #3 DPS<br />
        D>S>A Doppelverbindung: Bei BH1 und BH4 nimmt nur eine Person beide Verbindungen. BH1: #1 Support, #1 DPS; BH4: #3 Support, #3 DPS<br />
        Generisch: Nennt die Nothingness-Setnummer und die Verbindungsrichtungen im Uhrzeigersinn ab Kefka.`,
        fr:
          `Priorité des liens configurée relativement à Kefka : DPS sens horaire, Support 2e sens horaire, Bourbier du chaos 3e sens horaire<br />
        D>S>A: #1 DPS, #1 Support, #1 Bourbier, #2 DPS, #2 Support, #2 Bourbier, #3 DPS, #3 Support<br />
        S>D>A: #1 Support, #1 DPS, #1 Bourbier, #2 Support, #2 DPS, #2 Bourbier, #3 Support, #3 DPS<br />
        D>S>A double lien : TN1 et TN4 : une seule personne prend les liens. TN1 #1 Support, #1 DPS ; TN4 #3 Support, #3 DPS<br />
        Générique : annonce le numéro de série du Rayon du néant et les directions des liens dans le sens horaire depuis Kefka`,
        cn: `以凯夫卡为基准的连线优先级配置: DPS顺时针, T奶第2顺时针, 泥土第3顺时针<br />
        D>S>A: #1 DPS, #1 T奶, #1 泥土, #2 DPS, #2 T奶, #2 泥土, #3 DPS, #3 T奶<br />
        S>D>A: #1 T奶, #1 DPS, #1 泥土, #2 T奶, #2 DPS, #2 泥土, #3 T奶, #3 DPS<br />
        D>S>A 双线: 黑洞1与黑洞4仅1人拿连线。黑洞1 #1 T奶, #1 DPS; 黑洞4 #3 T奶, #3 DPS<br />
        通用: 播报虚无组编号及以凯夫卡为基准顺时针`,
        ko: `케프카 기준 선 우선순위: 딜러는 시계 방향 첫 번째, 탱힐은 두 번째, 혼돈의 진흙 대상자는 세 번째<br />
        딜러>탱힐>진흙: 1번 딜러, 1번 탱힐, 1번 진흙, 2번 딜러, 2번 탱힐, 2번 진흙, 3번 딜러, 3번 탱힐<br />
        탱힐>딜러>진흙: 1번 탱힐, 1번 딜러, 1번 진흙, 2번 탱힐, 2번 딜러, 2번 진흙, 3번 탱힐, 3번 딜러<br />
        딜러>탱힐>진흙 선 2개: 1번과 4번 블랙홀만 한 명이 선을 가져갑니다. 1번 블랙홀은 1번 탱힐과 1번 딜러, 4번 블랙홀은 3번 탱힐과 3번 딜러<br />
        기본값: 무의 파동 세트 번호와 케프카 기준 시계 방향 선 위치를 알립니다.`,
      },
      name: {
        en: 'P3 Black Hole Order',
        de: 'P3 Schwarzloch-Reihenfolge',
        fr: 'Ordre P3 Trou noir',
        cn: 'P3 黑洞顺序',
        ko: '3페이즈 블랙홀 순서',
      },
      type: 'select',
      options: {
        en: {
          'D>S>A': 'dsa',
          'S>D>A': 'sda',
          'D>S>A Double Tether': 'modified',
          'Generic calls': 'none',
        },
        de: {
          'D>S>A': 'dsa',
          'S>D>A': 'sda',
          'D>S>A Doppelverbindung': 'modified',
          'Generische Ausrufe': 'none',
        },
        cn: {
          'D>S>A': 'dsa',
          'S>D>A': 'sda',
          'D>S>A 双线': 'modified',
          '通用播报': 'none',
        },
        ko: {
          '딜러>탱힐>진흙': 'dsa',
          '탱힐>딜러>진흙': 'sda',
          '딜러>탱힐>진흙 선 2개': 'modified',
          '기본값': 'none',
        },
      },
      default: 'none',
    },
    {
      id: 'blackHoleTether',
      comment: {
        en: `Whether to call true north or clockwise number from Kefka`,
        de: `Ob Himmelsrichtungen oder die Nummer im Uhrzeigersinn ab Kefka ausgerufen werden`,
        fr: `Annoncer le vrai Nord ou le numéro dans le sens horaire depuis Kefka`,
        cn: `以真北或凯夫卡顺时针编号进行播报`,
        ko: `절대 방위와 케프카 기준 시계 방향 번호 중 사용할 알림을 선택합니다.`,
      },
      name: {
        en: 'P3 Black Hole Tether True North or Clockwise Number',
        de: 'P3 Schwarzloch-Verbindung: Himmelsrichtung oder Nummer im Uhrzeigersinn',
        fr: 'Lien Trou noir P3 : vrai Nord ou numéro horaire',
        cn: 'P3 黑洞连线真北或顺时针编号',
        ko: '3페이즈 블랙홀 선 절대 방위 또는 시계 방향 번호',
      },
      type: 'select',
      options: {
        en: {
          'True North': 'true',
          'Clockwise Number': 'clock',
        },
        de: {
          'Himmelsrichtungen': 'true',
          'Nummer im Uhrzeigersinn': 'clock',
        },
        cn: {
          '真北': 'true',
          '顺时针编号': 'clock',
        },
        ko: {
          '절대 방위': 'true',
          '시계 방향 번호': 'clock',
        },
      },
      default: 'true',
    },
    {
      id: 'celestriad',
      comment: {
        en:
          `Clockwise: Soak first element clockwise to your debuff. If no-debuff, first element counterclockwise that has two towers<br />
          Counterclockwise: Soak first element counterclockwise to your debuff. If no-debuff, first element clockwise that has two towers`,
      },
      name: {
        en: 'P5 Celestriad Tower Order',
      },
      type: 'select',
      options: {
        en: {
          'Clockwise': 'clockwise',
          'Counterclockwise': 'counterclockwise',
        },
      },
      default: 'clockwise',
    },
  ],
  timelineFile: 'dancing_mad.txt',
  initData: () => {
    return {
      phase: 'p1',
      middleCount: 0,
      // Phase 1
      actorPositions: {},
      gravenImageCount: 0,
      blueTowerIds: [],
      purpleTowerIds: [],
      yellowTowerIds: [],
      eyeTowerIds: [],
      fakeEyeTowerIds: [],
      waveCannonTargets: [],
      doubleTroubleTrapTargets: [],
      // Phase 2
      pathOfLightCounter: 1,
      pathOfLightStackPlayers: [],
      forsakenPlayerHeadmarkers: {},
      isForsakenGroupA: false,
      forsakenGroupA: [],
      forsakenGroupB: [],
      trineDirNums: [],
      // Phase 3
      windCrystalNext: false,
      fireElementPlayers: [],
      waterElementPlayers: [],
      inLine: {},
      hadAccretion: false,
      blackHoleIdDirNums: {},
      nothingnessTracker: 1,
      blackHoleTetherDirNums: [],
      isSecondPuddle: false,
      isKnockDown2: false,
      blizzardStarted: false,
      // Phase 4
      grandCrossCount: 0,
      shortShriekPlayers: [],
      longShriekPlayers: [],
      shortForkedPlayers: [],
      longForkedPlayers: [],
      shortCompressedPlayers: [],
      longCompressedPlayers: [],
      firstShortBombPlayers: [],
      firstLongBombPlayers: [],
      secondShortBombPlayers: [],
      secondLongBombPlayers: [],
      // Phase 5
      repeaterCount: 0,
      firstFlood: [],
      orchestraCount: 0,
      hitByHoly: false,
      hitByFlare: false,
      celestriadDebuffCollect: true,
      celestriadTowerSet: 0,
      celestriadDirNumToTower: {},
      celestriadTowerToDirNum: {},
      celestriadLightningTower: [],
      celestriadIceTower: [],
      celestriadFireTower: [],
      forsakenCount: 0,
    };
  },
  timelineTriggers: [],
  triggers: [
    {
      id: 'DMU Phase 1-4 Tracker',
      type: 'StartsUsing',
      netRegex: { id: Object.keys(phases) },
      run: (data, matches) => data.phase = phases[matches.id] ?? 'unknown',
    },
    {
      id: 'DMU Phase 5 Tracker',
      // Ultimate Kefka
      // Track jumps to middle for earlier P5 and Ultima Upsurge
      // Rather than using BB40 Ultima Repeater
      type: 'Ability',
      netRegex: { id: 'C3FD', source: 'Kefka', capture: false },
      run: (data) => {
        data.middleCount = data.middleCount + 1;
        if (data.middleCount === 5)
          data.phase = 'p5';
      },
    },
    {
      id: 'DMU ActorSetPos Tracker',
      // P1 Graven Image tethers
      // P3 Max actor location
      // P5 Flood
      type: 'ActorSetPos',
      netRegex: { id: '4[0-9A-Fa-f]{7}', capture: true },
      run: (data, matches) =>
        data.actorPositions[matches.id] = {
          x: parseFloat(matches.x),
          y: parseFloat(matches.y),
          heading: parseFloat(matches.heading),
        },
    },
    {
      id: 'DMU P1 Revolting Ruin III',
      // Tankbuster targets highest enmity then second highest enmity
      // A tank swap can happen to have MT take both hits
      type: 'HeadMarker',
      netRegex: { id: headMarkerData['tankbuster'], capture: true },
      alertText: (data, matches, output) => {
        const target = matches.target;
        if (target === data.me)
          return output.cleaveOnYou!();

        if (data.role === 'tank')
          return output.cleaveSwap!({
            player: data.party.member(target),
          });

        if (data.role === 'healer')
          return output.cleaveOnPlayer!({
            player: data.party.member(target),
          });

        return output.avoidCleaves!();
      },
      outputStrings: {
        in: Outputs.in,
        out: Outputs.out,
        cleaveOnYou: Outputs.tankCleaveOnYou,
        avoidCleaves: Outputs.avoidTankCleaves,
        cleaveOnPlayer: {
          en: 'Tank Cleave on ${player}',
          de: 'Tank Cleave auf ${player}',
          fr: 'Tank cleave sur ${player}',
          cn: '坦克顺劈点${player}',
          ko: '${player}에게 광역 탱버',
        },
        cleaveSwap: { // Defaulting to same output as cleaveOnPlayer
          en: 'Tank Cleave on ${player}',
          de: 'Tank Cleave auf ${player}',
          cn: '坦克顺劈点${player}',
          ko: '${player}에게 광역 탱버',
        },
      },
    },
    {
      id: 'DMU P1 Graven Image Counter',
      // Used for timing of tether triggers
      type: 'StartsUsing',
      netRegex: { id: 'BCF2', source: 'Kefka', capture: false },
      run: (data) => data.gravenImageCount = data.gravenImageCount + 1,
    },
    {
      id: 'DMU P1 Graven Image Tether Collect',
      // 271 ActorSetPos lines indicate where the tether is coming from
      // 261 CombatantMemory lines may also indicate this
      // Graven Image 1:
      // (100, 56, 18.5) Center Tether, Will be target of BAA9 Pulse Wave (knockback)
      // Graven Image 2:
      // (102.5, 27, 22.5) Center Tether, Will be target of BAAC Gravitas (puddles)
      // (126, 41.5, 7) Right Tether, Will be target of BAB0 Vitrophyre (rocks)
      // Graven Image 3:
      // (95, 25, 27) Left Tether, Will be target of BAB5 Indulgent Will which causes 503 Confused
      // (107, 43, 8.5) Right tether, Will be target of BAB6 Idyllic Will which causes 131E Sleep
      type: 'Tether',
      netRegex: { id: headMarkerData['imageTether'], capture: true },
      condition: Conditions.targetIsYou(),
      delaySeconds: 0.1, // Actor position data can come after tether in log
      run: (data, matches) => {
        const actor = data.actorPositions[matches.sourceId];
        if (actor === undefined) {
          data.gravenImageTether = 'unknown';
          return;
        }

        const x = actor.x;
        // Graven Image 1: Pulse Wave target
        if (x < 101 && x > 99)
          data.gravenImageTether = 'pulse';
        else if (x < 103 && x > 101) // Graven Image 2: Gravitas target
          data.gravenImageTether = 'gravitas';
        else if (x > 125) // Graven Image 2: Vitrophyre target
          data.gravenImageTether = 'vitrophyre';
        else if (x < 100) // Graven Image 3: Indulgent Will target
          data.gravenImageTether = 'indulgent';
        else if (x < 108 && x > 106) // Graven Image 3: Idyllic Will target
          data.gravenImageTether = 'idyllic';
        else
          data.gravenImageTether = 'unknown';
      },
    },
    {
      id: 'DMU P1 Pulse Wave Tethers',
      type: 'Tether',
      netRegex: { id: headMarkerData['imageTether'], capture: true },
      condition: (data, matches) => {
        return data.me === matches.target && data.gravenImageCount === 1;
      },
      delaySeconds: 0.1, // Actor position data can come after tether in log
      durationSeconds: 7,
      infoText: (data, matches, output) => {
        const actor = data.actorPositions[matches.sourceId];
        if (actor === undefined)
          return output.tetherOnYou!();

        const x = actor.x;
        // Graven Image 1: Pulse Wave target
        if (x < 101 && x > 99)
          return output.pulse!();
        return output.tetherOnYou!();
      },
      outputStrings: {
        tetherOnYou: {
          en: 'Tether on YOU',
          de: 'Verbindung auf DIR',
          fr: 'Lien sur VOUS',
          ja: '線ついた',
          cn: '连线点名',
          ko: '선 대상자 지정됨',
          tc: '連線點名',
        },
        pulse: Outputs.knockback, // Cannot be immuned, happens within 6s of tether
      },
    },
    {
      id: 'DMU P1 and P4 Mystery Magic Collect',
      type: 'HeadMarker',
      netRegex: {
        id: [
          headMarkerData['trueFire'],
          headMarkerData['trueIce'],
          headMarkerData['trueThunder'],
          headMarkerData['fakeFire'],
          headMarkerData['fakeIce'],
          headMarkerData['fakeThunder'],
        ],
        capture: true,
      },
      run: (data, matches) => {
        switch (matches.id) {
          case headMarkerData['trueFire']:
            data.isFireTrue = true;
            return;
          case headMarkerData['fakeFire']:
            data.isFireTrue = false;
            return;
          case headMarkerData['trueIce']:
            data.isIceTrue = true;
            return;
          case headMarkerData['fakeIce']:
            data.isIceTrue = false;
            return;
          case headMarkerData['trueThunder']:
            data.isThunderTrue = true;
            return;
          case headMarkerData['fakeThunder']:
            data.isThunderTrue = false;
            return;
        }
      },
    },
    {
      id: 'DMU P1 Fire Head Marker Collect',
      type: 'HeadMarker',
      netRegex: { id: [headMarkerData['dorito'], headMarkerData['stack']], capture: true },
      suppressSeconds: 2,
      run: (data, matches) => data.fireMarker = matches.id,
    },
    {
      id: 'DMU P1 Mystery Magic Ice and Fire',
      // Set 1: Only Ice and Fire should be set
      type: 'StartsUsing',
      netRegex: { id: 'BA94', source: 'Kefka', capture: false },
      condition: (data) => {
        return data.isIceTrue !== undefined && data.isFireTrue !== undefined;
      },
      infoText: (data, _matches, output) => {
        const fireMarker = data.fireMarker;
        if (
          (fireMarker === headMarkerData['dorito'] && data.isFireTrue) ||
          (fireMarker === headMarkerData['stack'] && !data.isFireTrue)
        )
          return data.isIceTrue
            ? output.spreadTrueIce!({ mech: output.spread!(), ice: output.trueIce!() })
            : output.spreadFakeIce!({ mech: output.spread!(), ice: output.fakeIce!() });

        if (
          (fireMarker === headMarkerData['dorito'] && !data.isFireTrue) ||
          (fireMarker === headMarkerData['stack'] && data.isFireTrue)
        ) {
          return data.isIceTrue
            ? output.stackTrueIce!({ mech: output.stack!(), ice: output.trueIce!() })
            : output.stackFakeIce!({ mech: output.stack!(), ice: output.fakeIce!() });
        }
      },
      outputStrings: {
        ...mysteryMagicIceOutputStrings,
        ...mysteryMagicFireOutputStrings,
        stackTrueIce: {
          en: '${mech} + ${ice}',
          de: '${mech} + ${ice}',
          fr: '${mech} + ${ice}',
          cn: '${mech} + ${ice}',
          ko: '${mech} + ${ice}',
        },
        stackFakeIce: {
          en: '${mech} + ${ice}',
          de: '${mech} + ${ice}',
          fr: '${mech} + ${ice}',
          cn: '${mech} + ${ice}',
          ko: '${mech} + ${ice}',
        },
        spreadTrueIce: {
          en: '${mech} + ${ice}',
          de: '${mech} + ${ice}',
          fr: '${mech} + ${ice}',
          cn: '${mech} + ${ice}',
          ko: '${mech} + ${ice}',
        },
        spreadFakeIce: {
          en: '${mech} + ${ice}',
          de: '${mech} + ${ice}',
          fr: '${mech} + ${ice}',
          cn: '${mech} + ${ice}',
          ko: '${mech} + ${ice}',
        },
      },
    },
    {
      id: 'DMU P1 Graven Image Tether Cleanup',
      // Clear on Ability:
      // BAA9 Pulse Wave
      // BAAC Gravitas
      // BAB0 vitrophyre
      // BAB5 Indulgent Will
      // BAB6 Idyllic Will
      type: 'Ability',
      netRegex: {
        id: ['BAA9', 'BAAC', 'BAB0', 'BAB5', 'BAB6'],
        source: 'Graven Image',
        capture: true,
      },
      suppressSeconds: 1,
      run: (data, matches) => {
        // Player could die and this ability then not target them
        // Need intelligent way to remove once related ability has executed
        // Clear data if ability matches our tether
        const abilityMap = {
          'pulse': 'BAAC',
          'gravitas': 'BAA9',
          'vitrophyre': 'BAB0',
          'indulgent': 'BAB5',
          'idyllic': 'BAB6',
          'unknown': 'unknown',
        };
        const tether = data.gravenImageTether ?? 'unknown';
        const tetherAbilityId = abilityMap[tether];
        if (tetherAbilityId === matches.id || tether === 'unknown')
          delete data.gravenImageTether;
      },
    },
    {
      id: 'DMU P1 Graven Image Collect',
      // Tower entity actions
      // The CombatantMemory Add lines are added prior to combat
      // OverlayPlugin can retrieve the matching BNpcID
      // However, these entities seem to always spawn in the same order and the
      // first tower is the highest ID and the towers are in sequential order
      // These are the BNpcID values:
      // 1EBFBB (2015163) => Wave Cannon entity (blue)
      // 1EBFBC (2015164) => Gravitational Wave entity (purple)
      // 1EBFBD (2015165) => Intemperate Will entity (yellow)
      // 1EBFBE (2015166) => Indolent Will entity (eye)
      // 1EBFBF (2015167) => Ave Maria entity (fake eye)
      // There are two of each, they are added at start of fight
      type: 'ActorControlExtra',
      netRegex: { category: '019D', param1: '40', param2: '80', capture: true },
      preRun: (data, matches) => {
        const id = parseInt(matches.id, 16);
        const blueTowers = [id, id - 1]; // First tower is blue and highest ID
        const purpleTowers = [id - 2, id - 4]; // Next are in pair with yellow
        const yellowTowers = [id - 3, id - 5];
        const eyeTowers = [id - 7, id - 9]; // Next are in paire with fake
        const fakeEyeTowers = [id - 6, id - 8];

        const toStringId = (id: number): string => {
          return id.toString(16).toUpperCase();
        };
        data.blueTowerIds = blueTowers.map((id) => toStringId(id));
        data.purpleTowerIds = purpleTowers.map((id) => toStringId(id));
        data.yellowTowerIds = yellowTowers.map((id) => toStringId(id));
        data.eyeTowerIds = eyeTowers.map((id) => toStringId(id));
        data.fakeEyeTowerIds = fakeEyeTowers.map((id) => toStringId(id));
      },
      suppressSeconds: 99999,
    },
    {
      id: 'DMU P1 Wave Cannon',
      // BAA8 Wave Cannon is an instant cast from Graven Image
      // This gives a ~5 second warning to spread
      type: 'ActorControlExtra',
      netRegex: { category: '019D', param1: '40', param2: '80', capture: false },
      suppressSeconds: 99999, // First instance is a blue tower
      alertText: (_data, _matches, output) => output.waveCannonLine!(),
      outputStrings: {
        waveCannonLine: {
          en: 'E/W Spread',
          de: 'O/W Verteilen',
          fr: 'Dispersion E/O',
          cn: '左/右分散',
          ko: '동/서 산개',
        },
      },
    },
    {
      id: 'DMU P1 Wave Cannon Collect',
      // Collect players hit by Wave Cannon to tell who soaks tower followup and who avoids tower
      type: 'Ability',
      netRegex: { id: 'BAA8', source: 'Graven Image', capture: true },
      run: (data, matches) => data.waveCannonTargets.push(matches.target),
    },
    {
      id: 'DMU P1 Double-trouble Trap Collect',
      // Times are 5s, 68s, and 49s
      type: 'GainsEffect',
      netRegex: { effectId: '13D6', capture: true },
      run: (data, matches) => data.doubleTroubleTrapTargets.push(matches.target),
    },
    {
      id: 'DMU P1 Wave Cannon Explosion Towers',
      // Wave Cannon gives a vulnerability which causes death to BAAA Explosion soaks
      // Sacraficing a player who clipped to prevent party 90% damage down from
      // BAAB Unmitigated Explosion seems ideal, although different clients may
      // get different order
      // Suprisingly the Unmitigated Explosion doesn't deal damage
      // Players have ~4s to soak the tower
      type: 'Ability',
      netRegex: { id: 'BAA8', source: 'Graven Image', capture: false },
      delaySeconds: 0.1,
      suppressSeconds: 1,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = {
          getTowers: Outputs.getTowers,
          avoid: {
            en: 'Avoid towers',
            de: 'Türme vermeiden',
            fr: 'Évitez les tours',
            ja: '塔回避',
            cn: '远离塔',
            ko: '탑 피하기',
            tc: '遠離塔',
          },
          extra: {
            en: 'Extra Tower',
            de: 'Extra Turm',
            fr: 'Tour supplémentaire',
            cn: '额外塔',
            ko: '남는 탑',
          },
        };
        const avoidedCannon = data.waveCannonTargets.indexOf(data.me) !== -1;

        // Option for player to soak the tower for p1 prog?
        if (avoidedCannon && data.waveCannonTargets.length > 4)
          return { infoText: output.extra!() };

        // Avoid the tower
        if (avoidedCannon)
          return { alertText: output.avoid!() };

        // Player didn't get hit, they will need to soak a tower
        return { alertText: output.getTowers!() };
      },
    },
    {
      id: 'DMU P1 Double-trouble Trap Knockback',
      type: 'GainsEffect',
      netRegex: { effectId: '13D6', capture: true },
      delaySeconds: (_data, matches) => parseFloat(matches.duration) - 3.9, // First one needs 0.1 delay for collect
      durationSeconds: 3.9,
      suppressSeconds: 1,
      response: (data, matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = trapOutputStrings;

        // If players died before the duration ended
        if (data.doubleTroubleTrapTargets.length === 0)
          return;

        const severity = data.doubleTroubleTrapTargets.includes(data.me) ? 'alertText' : 'infoText';
        const players = data.doubleTroubleTrapTargets.map(
          (player) => {
            if (player === data.me)
              return output.you!();
            return data.party.member(player);
          },
        );
        const msg = players?.join(', ');

        const duration = parseFloat(matches.duration);
        if (duration < 6)
          return { [severity]: output.knockbackFrom1!({ players: msg }) };
        if (duration > 67)
          return { [severity]: output.knockbackFrom2!({ players: msg }) };

        if (data.gravenImageTether === 'idyllic')
          return { [severity]: output.knockbackFrom3Sleep!({ players: msg }) };
        if (data.gravenImageTether === 'indulgent')
          return { [severity]: output.knockbackFrom3Confuse!({ players: msg }) };
        return { [severity]: output.knockbackFrom3!({ players: msg }) };
      },
    },
    {
      id: 'DMU P1 Double-trouble Trap Cleanup',
      // Players dying will also trigger this
      type: 'LosesEffect',
      netRegex: { effectId: '13D6', capture: true },
      run: (data, matches) => {
        data.doubleTroubleTrapTargets = data.doubleTroubleTrapTargets.filter(
          (target) => target !== matches.target,
        );
      },
    },
    {
      id: 'DMU P1 Double-trouble Trap 2 Early',
      type: 'GainsEffect',
      netRegex: { effectId: '13D6', capture: true },
      delaySeconds: 0.3, // Time between debuff and dying from the application
      suppressSeconds: 1,
      infoText: (data, matches, output) => {
        // Ignore first set and third set
        if (parseFloat(matches.duration) < 67)
          return;

        // Check if players died
        if (data.doubleTroubleTrapTargets.length === 0)
          return;

        const players = data.doubleTroubleTrapTargets.map(
          (player) => {
            if (player === data.me)
              return output.you!();
            return data.party.member(player);
          },
        );
        const msg = players?.join(', ');
        return output.knockbackFromLater!({ players: msg });
      },
      outputStrings: trapOutputStrings,
    },
    {
      id: 'DMU P1 and P4 Mystery Magic Ice and Thunder',
      // P1 Set 2: Only Ice and Thunder should be set
      // P4 All BA94 Mystery Magic casts
      type: 'StartsUsing',
      netRegex: { id: 'BA94', source: 'Kefka', capture: false },
      condition: (data) => {
        return data.isIceTrue !== undefined && data.isThunderTrue !== undefined;
      },
      infoText: (data, _matches, output) => {
        if (data.isThunderTrue) {
          return data.isIceTrue
            ? output.trueIceTrueThunder!()
            : output.fakeIceTrueThunder!();
        }
        return data.isIceTrue
          ? output.trueIceFakeThunder!()
          : output.fakeIceFakeThunder!();
      },
      outputStrings: mysteryMagicIceThunderOutputStrings,
    },
    {
      id: 'DMU P1 Light of Judgment',
      type: 'StartsUsing',
      netRegex: { id: 'C622', source: 'Kefka', capture: false },
      response: Responses.bigAoe(),
    },
    {
      id: 'DMU P1 Hyperdrive',
      // This hits three times
      // Occurs 3.1s after C622 Light of Judgment, which is a 5s cast
      type: 'StartsUsing',
      netRegex: { id: 'C622', source: 'Kefka', capture: true },
      delaySeconds: (_data, matches) => parseFloat(matches.castTime) - 2, // Result in ~5.1s warning
      response: Responses.tankBuster(),
    },
    {
      id: 'DMU P1 Mystery Magic Ice, and Gravitas and Vitrophyre Tethers 1',
      // BA95 Blizzard III Blowout
      // Set 3: P1 Ice Only, and Gravitas and Vitrophyre Tethers
      // Occurs between Graven Image Set 2 and Set 3
      type: 'StartsUsing',
      netRegex: { id: 'BA95', source: 'Kefka', capture: false },
      condition: (data) => {
        if (
          data.isIceTrue !== undefined &&
          data.isThunderTrue === undefined &&
          data.isFireTrue === undefined &&
          data.phase === 'p1'
        )
          return true;
        return false;
      },
      infoText: (data, _matches, output) => {
        const hasVitrophyre = data.gravenImageTether === 'vitrophyre';
        return data.isIceTrue
          ? output.trueIcePuddle!({
            mech1: output.trueIce!(),
            mech2: output.puddle!(),
            mech3: hasVitrophyre ? output.spread!() : output.middle!(),
          })
          : output.fakeIcePuddle!({
            mech1: output.fakeIce!(),
            mech2: output.puddle!(),
            mech3: hasVitrophyre ? output.spread!() : output.middle!(),
          });
      },
      outputStrings: {
        ...mysteryMagicIceOutputStrings,
        ...mysteryMagicLookOutputStrings,
        puddle: {
          en: 'Bait Puddle',
          de: 'Fläche ködern',
          fr: 'Déposez',
          ja: 'AOE誘導',
          cn: '诱导AOE',
          ko: '장판 유도',
          tc: '誘導AOE',
        },
        middle: Outputs.goIntoMiddle,
        spread: Outputs.spread,
        trueIcePuddle: {
          en: '${mech1} + ${mech2} => ${mech3}',
          de: '${mech1} + ${mech2} => ${mech3}',
          fr: '${mech1} + ${mech2} => ${mech3}',
          cn: '${mech1} + ${mech2} => ${mech3}',
          ko: '${mech1} + ${mech2} => ${mech3}',
        },
        fakeIcePuddle: {
          en: '${mech1} + ${mech2} => ${mech3}',
          de: '${mech1} + ${mech2} => ${mech3}',
          fr: '${mech1} + ${mech2} => ${mech3}',
          cn: '${mech1} + ${mech2} => ${mech3}',
          ko: '${mech1} + ${mech2} => ${mech3}',
        },
      },
    },
    {
      id: 'DMU P1 Vitrophyre',
      // Trigger on BAAC Gravitas, ~4s to get away
      type: 'Ability',
      netRegex: { id: 'BAAC', source: 'Graven Image', capture: false },
      suppressSeconds: 1,
      alertText: (data, _matches, output) => {
        if (data.gravenImageTether === 'vitrophyre')
          return output.spread!();
        return output.avoidTethers!();
      },
      outputStrings: {
        avoidTethers: {
          en: 'Avoid Tethered Players',
          de: 'Vermeide verbundene Spieler',
          fr: 'Évitez les joueurs liés',
          cn: '避开连线玩家',
          ko: '선 대상자 피하기',
        },
        spread: {
          en: 'Spread (avoid puddles)',
          de: 'Verteilen (vermeide Flächen)',
          fr: 'Dispersion (évitez les flaques)',
          cn: '分散(避开圈圈)',
          ko: '산개 (장판 피하기)',
        },
      },
    },
    {
      id: 'DMU P1 Double-trouble Trap 3 Early',
      type: 'GainsEffect',
      netRegex: { effectId: '13D6', capture: true },
      delaySeconds: 0.3, // Time between debuff and dying from the application
      suppressSeconds: 1,
      infoText: (data, matches, output) => {
        const duration = parseFloat(matches.duration);
        // Only capture 3rd set
        if (duration < 48 || duration > 50)
          return;

        // Check if players died
        if (data.doubleTroubleTrapTargets.length === 0)
          return;

        const players = data.doubleTroubleTrapTargets.map(
          (player) => {
            if (player === data.me)
              return output.you!();
            return data.party.member(player);
          },
        );
        const msg = players?.join(', ');
        return output.knockbackFromLater!({ players: msg });
      },
      outputStrings: trapOutputStrings,
    },
    {
      id: 'DMU P1 Impertinent Will',
      type: 'ActorControlExtra',
      netRegex: { category: '019D', param1: '40', param2: '80', capture: true },
      condition: (data, matches) => data.yellowTowerIds.includes(matches.id),
      alertText: (_data, _matches, output) => output.goWest!(),
      outputStrings: {
        goWest: Outputs.getLeftAndWest,
      },
    },
    {
      id: 'DMU P1 Gravitational Wave',
      type: 'ActorControlExtra',
      netRegex: { category: '019D', param1: '40', param2: '80', capture: true },
      condition: (data, matches) => data.purpleTowerIds.includes(matches.id),
      alertText: (_data, _matches, output) => output.goEast!(),
      outputStrings: {
        goEast: Outputs.getRightAndEast,
      },
    },
    {
      id: 'DMU P1 Gravitas and Vitrophyre Tethers 2',
      type: 'Tether',
      netRegex: { id: headMarkerData['imageTether'], capture: true },
      condition: (data, matches) => {
        return data.me === matches.target &&
          data.isIceTrue !== undefined &&
          data.isThunderTrue === undefined &&
          data.isFireTrue === undefined;
      },
      delaySeconds: 2,
      durationSeconds: 6,
      infoText: (data, matches, output) => {
        const actor = data.actorPositions[matches.sourceId];
        if (actor === undefined)
          return output.tetherOnYou!();

        const x = actor.x;
        if (x < 103 && x > 101) // Graven Image 2: Gravitas target
          return output.gravitas!({
            mech1: output.puddle!(),
            mech2: output.middle!(),
          });
        if (x > 125) // Graven Image 2: Vitrophyre target
          return output.vitrophyre!({
            mech1: output.puddle!(),
            mech2: output.spread!(),
          });
        return output.tetherOnYou!();
      },
      outputStrings: {
        puddle: {
          en: 'Bait Puddle',
          de: 'Fläche ködern',
          fr: 'Déposez',
          ja: 'AOE誘導',
          cn: '诱导AOE',
          ko: '장판 유도',
          tc: '誘導AOE',
        },
        middle: Outputs.goIntoMiddle,
        spread: Outputs.spread,
        tetherOnYou: {
          en: 'Tether on YOU',
          de: 'Verbindung auf DIR',
          fr: 'Lien sur VOUS',
          ja: '線ついた',
          cn: '连线点名',
          ko: '선 대상자 지정됨',
          tc: '連線點名',
        },
        gravitas: {
          en: '${mech1} => ${mech2}',
          de: '${mech1} => ${mech2}',
          fr: '${mech1} => ${mech2}',
          cn: '${mech1} => ${mech2}',
          ko: '${mech1} => ${mech2}',
        },
        vitrophyre: {
          en: '${mech1} => ${mech2}',
          de: '${mech1} => ${mech2}',
          fr: '${mech1} => ${mech2}',
          cn: '${mech1} => ${mech2}',
          ko: '${mech1} => ${mech2}',
        },
      },
    },
    {
      id: 'DMU P1 Tele-Portent Collect',
      // Debuffs distributed to 8 players:
      // Players with 2 of the same are always:
      // 130F Left  (7s) + 130F Left  (10s)
      // 130E Right (7s) + 130E Right (10s)
      // 130D Down  (7s) + 130D Down  (10s)
      // 130C Up    (7s) + 130C Up    (10s)
      //
      // The remaining players may have differing patterns:
      // Pattern 1:
      // 130D Down  (7s) + 13DA Left  (10s)
      // 13D9 Right (7s) + 130C Up    (10s)
      // 13D8 Down  (7s) + 130E Right (10s)
      // 130F Left  (7s) + 13D7 Up    (10s)
      //
      // Pattern 2:
      // 130D Down  (7s) + 13DA Left  (10s)
      // 13D9 Right (7s) + 130C Up    (10s)
      // 130E Right (7s) + 13D8 Down  (10s)
      // 13D7 Up    (7s) + 130F Left  (10s)
      //
      // Pattern 3:
      // 130D Down  (7s) + 13DA Left  (10s)
      // 13D9 Right (7s) + 130C Up    (10s)
      // 130E Right (7s) + 13D8 Down  (10s)
      // 130F Left  (7s) + 13D7 Up    (10s)
      //
      // Pattern 4:
      // 13DA Left  (7s) + 130D Down  (10s)
      // 130C Up    (7s) + 13D9 Right (10s)
      // 130E Right (7s) + 13D8 Down  (10s)
      // 130F Left  (7s) + 13D7 Up    (10s)
      //
      // Possibly More?
      // Varying strategies to resolve
      // Players with the same arrows will get a 6s 503 Confused which causes them to target nearest players
      // Players with different arrows will cause a 6s 131E Sleep aoe
      type: 'GainsEffect',
      netRegex: {
        effectId: [
          '130C', // Up
          '130D', // Down
          '130E', // Right
          '130F', // Left
          '13D7', // Up
          '13D8', // Down
          '13D9', // Right
          '13DA', // Left
        ],
        capture: true,
      },
      condition: Conditions.targetIsYou(),
      run: (data, matches) => {
        const effectMap: { [effectId: string]: typeof data.myTelePortent1 } = {
          '130C': 'up',
          '130D': 'down',
          '130E': 'right',
          '130F': 'left',
          '13D7': 'up',
          '13D8': 'down',
          '13D9': 'right',
          '13DA': 'left',
        };
        const duration = parseFloat(matches.duration);
        if (duration < 8) {
          data.myTelePortent1 = effectMap[matches.effectId];
          return;
        }
        data.myTelePortent2 = effectMap[matches.effectId];
      },
    },
    {
      id: 'DMU P1 Tele-Portents',
      type: 'GainsEffect',
      netRegex: {
        effectId: [
          '130C', // Up
          '130D', // Down
          '130E', // Right
          '130F', // Left
          '13D7', // Up
          '13D8', // Down
          '13D9', // Right
          '13DA', // Left
        ],
        capture: true,
      },
      condition: Conditions.targetIsYou(),
      durationSeconds: 7,
      infoText: (data, _matches, output) => {
        const tp1 = data.myTelePortent1;
        const tp2 = data.myTelePortent2;
        if (tp1 === undefined || tp2 === undefined)
          return;
        const portents = tp1 + tp2;

        if (data.triggerSetConfig.teleportent === 'clockwise') {
          // Relative to center of arena
          const dir1Map: { [tps: string]: typeof portents } = {
            'upup': 'west',
            'downdown': 'east',
            'rightright': 'north',
            'leftleft': 'south',
            'downleft': 'dirESE',
            'downright': 'northeast',
            'rightup': 'northwest',
            'rightdown': 'dirNNE',
            'leftup': 'dirSSW',
            'leftdown': 'southeast',
            'upright': 'dirWNW',
            'upleft': 'southwest',
          };
          // Relative to where player is
          const dir2Map: { [tps: string]: typeof portents } = {
            'upup': 'south',
            'downdown': 'north',
            'rightright': 'west',
            'leftleft': 'east',
            'downleft': 'south',
            'downright': 'west',
            'rightup': 'south',
            'rightdown': 'east',
            'leftup': 'west',
            'leftdown': 'north',
            'upright': 'north',
            'upleft': 'east',
          };
          const dir1 = dir1Map[portents];
          const dir2 = dir2Map[portents];

          return output.clockwise!({
            dir1: output[dir1 ?? 'unknown']!(),
            dir2: output[dir2 ?? 'unknown']!(),
          });
        }
        if (data.triggerSetConfig.teleportent === 'filipino') {
          const dir1Map: { [tps: string]: typeof portents } = {
            'upup': 'southeastOut',
            'downdown': 'northwestOut',
            'rightright': 'southwestOut',
            'leftleft': 'northeastOut',
            'downleft': 'dirWSW',
            'downright': 'southeastIn',
            'rightup': 'northeastIn',
            'rightdown': 'dirSSE',
            'leftup': 'dirNNW',
            'leftdown': 'southwestIn',
            'upright': 'dirENE',
            'upleft': 'northwestIn',
          };
          const dir2Map: { [tps: string]: typeof portents } = {
            'upup': 'north',
            'downdown': 'south',
            'rightright': 'east',
            'leftleft': 'west',
            'downleft': 'east',
            'downright': 'south',
            'rightup': 'east',
            'rightdown': 'north',
            'leftup': 'south',
            'leftdown': 'west',
            'upright': 'west',
            'upleft': 'north',
          };
          const dir1 = dir1Map[portents];
          const dir2 = dir2Map[portents];

          return output.filipino!({
            dir1: output[dir1 ?? 'unknown']!(),
            dir2: output[dir2 ?? 'unknown']!(),
          });
        }
        return output[portents]!();
      },
      outputStrings: {
        ...Directions.outputStrings16Dir,
        north: Outputs.north,
        northeast: Outputs.northeast,
        east: Outputs.east,
        southeast: Outputs.southeast,
        south: Outputs.south,
        southwest: Outputs.southwest,
        west: Outputs.west,
        northwest: Outputs.northwest,
        upup: {
          en: 'Up Portents',
          de: 'Hoch Zeichen',
          fr: 'Rideaux haut',
          cn: '上箭头',
          ko: '위쪽 화살표',
        },
        downdown: {
          en: 'Down Portents',
          de: 'Runter Zeichen',
          fr: 'Rideaux bas',
          cn: '下箭头',
          ko: '아래쪽 화살표',
        },
        rightright: {
          en: 'Right Portents',
          de: 'Rechts Zeichen',
          fr: 'Rideaux droite',
          cn: '右箭头',
          ko: '오른쪽 화살표',
        },
        leftleft: {
          en: 'Left Portents',
          de: 'Links Zeichen',
          fr: 'Rideaux gauche',
          cn: '左箭头',
          ko: '왼쪽 화살표',
        },
        downleft: {
          en: 'Down => Left Portent',
          de: 'Runter => Links Zeichen',
          fr: 'Rideau bas => gauche',
          cn: '下 => 左箭头',
          ko: '아래 => 왼쪽 화살표',
        },
        downright: {
          en: 'Down => Right Portent',
          de: 'Runter => Rechts Zeichen',
          fr: 'Rideau bas => droite',
          cn: '下 => 右箭头',
          ko: '아래 => 오른쪽 화살표',
        },
        rightup: {
          en: 'Right => Up Portent',
          de: 'Rechts => Hoch Zeichen',
          fr: 'Rideau droite => haut',
          cn: '右 => 上箭头',
          ko: '오른쪽 => 위 화살표',
        },
        rightdown: {
          en: 'Right => Down Portent',
          de: 'Rechts => Runter Zeichen',
          fr: 'Rideau droite => bas',
          cn: '右 => 下箭头',
          ko: '오른쪽 => 아래 화살표',
        },
        leftup: {
          en: 'Left => Up Portent',
          de: 'Links => Hoch Zeichen',
          fr: 'Rideau gauche => haut',
          cn: '左 => 上箭头',
          ko: '왼쪽 => 위 화살표',
        },
        leftdown: {
          en: 'Left => Down Portent',
          de: 'Links => Runter Zeichen',
          fr: 'Rideau gauche => bas',
          cn: '左 => 下箭头',
          ko: '왼쪽 => 아래 화살표',
        },
        upright: {
          en: 'Up => Right Portent',
          de: 'Hoch => Rechts Zeichen',
          fr: 'Rideau haut => droite',
          cn: '上 => 右箭头',
          ko: '위 => 오른쪽 화살표',
        },
        upleft: {
          en: 'Up => Left Portent',
          de: 'Hoch => Links Zeichen',
          fr: 'Rideau haut => gauche',
          cn: '上 => 左箭头',
          ko: '위 => 왼쪽 화살표',
        },
        clockwise: {
          en: '${dir1} => ${dir2}',
          de: '${dir1} => ${dir2}',
          fr: '${dir1} => ${dir2}',
          cn: '${dir1} => ${dir2}',
          ko: '${dir1} => ${dir2}',
        },
        filipino: {
          en: '${dir1} => ${dir2}',
          de: '${dir1} => ${dir2}',
          fr: '${dir1} => ${dir2}',
          cn: '${dir1} => ${dir2}',
          ko: '${dir1} => ${dir2}',
        },
        southeastOut: { // upup for Filipino
          en: 'Southeast Out',
          de: 'Südosten Außen',
          cn: '右下外',
          ko: '남동쪽 밖',
        },
        northwestOut: { // downdown for Filipino
          en: 'Northwest Out',
          de: 'Nordwesten Außen',
          cn: '左上外',
          ko: '북서쪽 밖',
        },
        southwestOut: { // rightright for Filipino
          en: 'Southwest Out',
          de: 'Südwesten Außen',
          cn: '左下外',
          ko: '남서쪽 밖',
        },
        northeastOut: { // leftleft for Filipino
          en: 'Northeast Out',
          de: 'Nordosten Außen',
          cn: '右上外',
          ko: '북동쪽 밖',
        },
        southeastIn: { // downright for Filipino
          en: 'Southeast In',
          de: 'Südosten Innen',
          cn: '右下内',
          ko: '남동쪽 안',
        },
        northeastIn: { // rightup for Filipino
          en: 'Northeast In',
          de: 'Nordosten Innen',
          cn: '右上内',
          ko: '북동쪽 안',
        },
        southwestIn: { // leftdown for Filipino
          en: 'Southwest In',
          de: 'Südwesten Innen',
          cn: '左下内',
          ko: '남서쪽 안',
        },
        northwestIn: { // upleft for Filipino
          en: 'Northwest In',
          de: 'Nordwesten Innen',
          cn: '左上内',
          ko: '북서쪽 안',
        },
      },
    },
    {
      id: 'DMU P1 Tele-Portent 2',
      // Not enough time to have lengthy TTS, but could configure this to give direction instead of move
      type: 'LosesEffect',
      netRegex: {
        effectId: [
          '130C', // Up
          '130D', // Down
          '130E', // Right
          '130F', // Left
          '13D7', // Up
          '13D8', // Down
          '13D9', // Right
          '13DA', // Left
        ],
        capture: true,
      },
      condition: (data, matches) => {
        if (data.me === matches.target)
          if (data.myTelePortent1 !== undefined)
            return true;
        return false;
      },
      durationSeconds: 3,
      response: Responses.moveAway('alert'),
    },
    {
      id: 'DMU P1 Tele-Portent Cleanup',
      type: 'LosesEffect',
      netRegex: {
        effectId: [
          '130C', // Up
          '130D', // Down
          '130E', // Right
          '130F', // Left
          '13D7', // Up
          '13D8', // Down
          '13D9', // Right
          '13DA', // Left
        ],
        capture: true,
      },
      condition: Conditions.targetIsYou(),
      suppressSeconds: 1,
      run: (data) => {
        delete data.myTelePortent1;
        delete data.myTelePortent2;
      },
    },
    {
      id: 'DMU P1 Indulgent Will and Idyllic Will Tethers (Early)',
      // There is 9.6s (not including 0.1s delay) until 503 Confuse or 131E
      // Sleep Applied. Corresponding Abilities are at ~9s (not including 0.1s delay)
      // Double-trouble Trap TTS comes out ~1s prior to the tethers
      type: 'Tether',
      netRegex: { id: headMarkerData['imageTether'], capture: true },
      condition: (data, matches) => {
        return data.me === matches.target && data.gravenImageCount === 3;
      },
      delaySeconds: 0.1, // Delay for collect of tower type
      durationSeconds: 5.5, // Time until reminder
      infoText: (data, matches, output) => {
        const actor = data.actorPositions[matches.sourceId];
        if (actor === undefined)
          return output.tetherOnYou!();

        const x = actor.x;
        if (x < 100) // Graven Image 3: Indulgent Will target
          return output.indulgent!();
        if (x < 108 && x > 106) // Graven Image 3: Idyllic Will target
          return output.idyllic!();
        return output.tetherOnYou!();
      },
      outputStrings: {
        tetherOnYou: {
          en: 'Tether on YOU',
          de: 'Verbindung auf DIR',
          fr: 'Lien sur VOUS',
          ja: '線ついた',
          cn: '连线点名',
          ko: '선 대상자 지정됨',
          tc: '連線點名',
        },
        indulgent: {
          en: 'Confuse Tether on YOU',
          de: 'Verwirrt Verbindung auf DIR',
          fr: 'Lien de confusion sur VOUS',
          cn: '混乱连线点名',
          ko: '혼란 선 대상자',
        },
        idyllic: {
          en: 'Sleep Tether on YOU',
          de: 'Schlaf Verbindung auf DIR',
          fr: 'Lien de sommeil sur VOUS',
          cn: '睡眠连线点名',
          ko: '수면 선 대상자',
        },
      },
    },
    {
      id: 'DMU P1 Indulgent Will and Idyllic Will Tethers Reminder',
      type: 'Tether',
      netRegex: { id: headMarkerData['imageTether'], capture: true },
      condition: (data, matches) => {
        return data.me === matches.target && data.gravenImageCount === 3;
      },
      delaySeconds: 5.6,
      durationSeconds: 4,
      alertText: (data, matches, output) => {
        const actor = data.actorPositions[matches.sourceId];
        if (actor === undefined)
          return output.tetherOnYou!();

        const x = actor.x;
        if (x < 100) // Graven Image 3: Indulgent Will target
          return output.indulgent!();
        if (x < 108 && x > 106) // Graven Image 3: Idyllic Will target
          return output.idyllic!();
        return output.tetherOnYou!();
      },
      outputStrings: {
        tetherOnYou: {
          en: 'Tether on YOU',
          de: 'Verbindung auf DIR',
          fr: 'Lien sur VOUS',
          ja: '線ついた',
          cn: '连线点名',
          ko: '선 대상자 지정됨',
          tc: '連線點名',
        },
        indulgent: {
          en: 'Confuse Tether on YOU',
          de: 'Verwirr-Verbindung auf DIR',
          fr: 'Lien de confusion sur VOUS',
          cn: '混乱连线点名',
          ko: '혼란 선 대상자',
        },
        idyllic: {
          en: 'Sleep Tether on YOU',
          de: 'Schlaf-Verbindung auf DIR',
          fr: 'Lien de sommeil sur VOUS',
          cn: '睡眠连线点名',
          ko: '수면 선 대상자',
        },
      },
    },
    {
      id: 'DMU P1 Ave Maria / Indolent Will Collect',
      // Collect for reminder with Mystery Magic
      type: 'ActorControlExtra',
      netRegex: { category: '019D', param1: '40', param2: '80', capture: true },
      run: (data, matches) => {
        const id = matches.id;
        if (data.eyeTowerIds.includes(id) || data.fakeEyeTowerIds.includes(matches.id))
          data.isTowerLookAway = data.eyeTowerIds.includes(id);
      },
    },
    {
      id: 'DMU P1 Ave Maria (Early)',
      // BAB3 Ave Maria
      // The animation is visible ~9.89s before cast goes off, however
      // When animation becomes visible, the players will be asleep or
      // confused for another ~3.4s. Once the debuff ends the players have
      // ~6.4s to turn character
      type: 'ActorControlExtra',
      netRegex: { category: '019D', param1: '40', param2: '80', capture: true },
      condition: (data, matches) => data.fakeEyeTowerIds.includes(matches.id),
      durationSeconds: 4.7, // Time until reminder
      infoText: (_data, _matches, output) => output.lookAtLater!(),
      outputStrings: {
        lookAtLater: {
          en: 'Look At Statue (later)',
          de: 'Schau zur Statue (später)',
          fr: 'Regardez la statue (après)',
          cn: '面对神像(稍后)',
          ko: '시선 바라보기 (나중에)',
        },
      },
    },
    {
      id: 'DMU P1 Indolent Will (Early)',
      // BAB4 Indolent Will
      type: 'ActorControlExtra',
      netRegex: { category: '019D', param1: '40', param2: '80', capture: true },
      condition: (data, matches) => data.eyeTowerIds.includes(matches.id),
      durationSeconds: 4.7, // Time until reminder
      infoText: (_data, _matches, output) => output.lookAwayLater!(),
      outputStrings: {
        lookAwayLater: {
          en: 'Look Away From Statue (later)',
          de: 'Schau weg von der Statue (später)',
          fr: 'Ne regardez pas la statue (après)',
          cn: '背对神像(稍后)',
          ko: '시선 피하기 (나중에)',
        },
      },
    },
    {
      id: 'DMU P1 Mystery Magic Fire and Thunder',
      // Set 3: Only Fire and Thunder should be set
      type: 'StartsUsing',
      netRegex: { id: 'BA94', source: 'Kefka', capture: false },
      condition: (data) => {
        if (
          data.isFireTrue !== undefined &&
          data.isThunderTrue !== undefined &&
          data.phase === 'p1'
        )
          return true;
        return false;
      },
      infoText: (data, _matches, output) => {
        const fireMarker = data.fireMarker;
        const isTowerLookAway = data.isTowerLookAway;
        const look = isTowerLookAway ? output.lookAway!() : output.lookAt!();
        if (
          (fireMarker === headMarkerData['dorito'] && data.isFireTrue) ||
          (fireMarker === headMarkerData['stack'] && !data.isFireTrue)
        ) {
          if (isTowerLookAway !== undefined)
            return data.isThunderTrue
              ? output.spreadTrueThunderLook!({
                mech: output.spread!(),
                thunder: output.trueThunder!(),
                look: look,
              })
              : output.spreadFakeThunderLook!({
                mech: output.spread!(),
                thunder: output.fakeThunder!(),
                look: look,
              });
          return data.isThunderTrue
            ? output.spreadTrueThunder!({
              mech: output.spread!(),
              thunder: output.trueThunder!(),
            })
            : output.spreadFakeThunder!({
              mech: output.spread!(),
              thunder: output.fakeThunder!(),
            });
        }

        if (
          (fireMarker === headMarkerData['dorito'] && !data.isFireTrue) ||
          (fireMarker === headMarkerData['stack'] && data.isFireTrue)
        ) {
          if (isTowerLookAway !== undefined)
            return data.isThunderTrue
              ? output.stackTrueThunderLook!({
                mech: output.stack!(),
                thunder: output.trueThunder!(),
                look: look,
              })
              : output.stackFakeThunderLook!({
                mech: output.stack!(),
                thunder: output.fakeThunder!(),
                look: look,
              });
          return data.isThunderTrue
            ? output.stackTrueThunder!({
              mech: output.stack!(),
              thunder: output.trueThunder!(),
            })
            : output.stackFakeThunder!({
              mech: output.stack!(),
              thunder: output.fakeThunder!(),
            });
        }
      },
      outputStrings: {
        ...mysteryMagicFireOutputStrings,
        ...mysteryMagicThunderOutputStrings,
        ...mysteryMagicLookOutputStrings,
        stackTrueThunderLook: {
          en: '${mech} + ${thunder} + ${look}',
          de: '${mech} + ${thunder} + ${look}',
          fr: '${mech} + ${thunder} + ${look}',
          cn: '${mech} + ${thunder} + ${look}',
          ko: '${mech} + ${thunder} + ${look}',
        },
        stackFakeThunderLook: {
          en: '${mech} + ${thunder} + ${look}',
          de: '${mech} + ${thunder} + ${look}',
          fr: '${mech} + ${thunder} + ${look}',
          cn: '${mech} + ${thunder} + ${look}',
          ko: '${mech} + ${thunder} + ${look}',
        },
        spreadTrueThunderLook: {
          en: '${mech} + ${thunder} + ${look}',
          de: '${mech} + ${thunder} + ${look}',
          fr: '${mech} + ${thunder} + ${look}',
          cn: '${mech} + ${thunder} + ${look}',
          ko: '${mech} + ${thunder} + ${look}',
        },
        spreadFakeThunderLook: {
          en: '${mech} + ${thunder} + ${look}',
          de: '${mech} + ${thunder} + ${look}',
          fr: '${mech} + ${thunder} + ${look}',
          cn: '${mech} + ${thunder} + ${look}',
          ko: '${mech} + ${thunder} + ${look}',
        },
        stackTrueThunder: {
          en: '${mech} + ${thunder}',
          de: '${mech} + ${thunder}',
          fr: '${mech} + ${thunder}',
          cn: '${mech} + ${thunder}',
          ko: '${mech} + ${thunder}',
        },
        stackFakeThunder: {
          en: '${mech} + ${thunder}',
          de: '${mech} + ${thunder}',
          fr: '${mech} + ${thunder}',
          cn: '${mech} + ${thunder}',
          ko: '${mech} + ${thunder}',
        },
        spreadTrueThunder: {
          en: '${mech} + ${thunder}',
          de: '${mech} + ${thunder}',
          fr: '${mech} + ${thunder}',
          cn: '${mech} + ${thunder}',
          ko: '${mech} + ${thunder}',
        },
        spreadFakeThunder: {
          en: '${mech} + ${thunder}',
          de: '${mech} + ${thunder}',
          fr: '${mech} + ${thunder}',
          cn: '${mech} + ${thunder}',
          ko: '${mech} + ${thunder}',
        },
      },
    },
    {
      id: 'DMU P1 and P4 Mystery Magic Cleanup',
      // C622 Light of Judgment to reset for the Graven Image 2
      // BB14 Grand Cross to reset between Myster Magic casts
      type: 'StartsUsing',
      netRegex: {
        id: ['BA94', 'C622', 'BB14'],
        source: ['Kefka', 'Neo Exdeath'],
        capture: false,
      },
      delaySeconds: 0.2, // BB14 could trigger delete prior to P4's BA94 output
      run: (data) => {
        delete data.isFireTrue;
        delete data.isIceTrue;
        delete data.isThunderTrue;
        delete data.fireMarker;
      },
    },
    {
      id: 'DMU P2 Ultimate Embrace',
      type: 'StartsUsing',
      netRegex: { id: 'C24C', source: 'Kefka', capture: true },
      response: Responses.sharedTankBuster(),
    },
    {
      id: 'DMU P2 Forsaken',
      // 7s cast
      type: 'StartsUsing',
      netRegex: { id: 'BABC', source: 'Kefka', capture: false },
      durationSeconds: 6.7,
      response: Responses.bigAoe('alert'),
    },
    {
      id: 'DMU P2 Spell\'s Trouble Clear Current Headmarker',
      // Each player gets 4 of these, using this to track when to clear from
      // Track when last one is lost
      type: 'LosesEffect',
      netRegex: { effectId: '13DB', capture: true },
      run: (data, matches) => {
        const target = matches.target;
        data.pathOfLightStackPlayers = data.pathOfLightStackPlayers.filter((t) => t !== target);
        delete data.forsakenPlayerHeadmarkers[target];
      },
    },
    {
      id: 'DMU P2 Path of Light Headmarker Tracker',
      // When standing in Path of Light tower, causes BAC0 Spelldriver (3-person stack)
      // When standing in Path of Light tower, causes BAC2 Spellwave (cone targetting nearest player)
      // When standing in Path of Light tower, causes BAC1 Spellscatter (small aoe on the player)
      // Headmarkers update ~2.5s prior to 13DB Spell's Trouble debuff count decrementing
      //
      // Stacks cannot exist with Even towers, there isn't enough players for near Baits
      // However, it is still possible to do an odd tower without having stacks
      // This seems to be treated as a special case as we find tower 7 give 4 stacks
      //
      // Possible Group solutions:
      // AAABBBBA
      // ABBAABBA
      // AAAABBBB, requires Tank LB3 due to forced 4 stacks from tower 7
      type: 'HeadMarker',
      netRegex: {
        id: [
          headMarkerData['stackPath'],
          headMarkerData['conePath'],
          headMarkerData['spreadPath'],
        ],
        capture: true,
      },
      run: (data, matches) => {
        const id = matches.id;
        const target = matches.target;

        // Clear previous Headmarker if set
        data.pathOfLightStackPlayers = data.pathOfLightStackPlayers.filter((t) => t !== target);
        data.forsakenPlayerHeadmarkers[matches.target] = forsakenHeadmarkerIdToName[id] ??
          'unknown';

        // On first headmarker, start everyone in same group
        // Excluding self as this reduces number of lookups to find partner
        if (data.pathOfLightCounter === 1 && data.me !== matches.target)
          data.forsakenGroupB.push(matches.target);

        // If the groups are uneven a tower was missed and it's probably a wipe
        if (data.pathOfLightCounter === 2) {
          // Remove from Group B
          data.forsakenGroupB = data.forsakenGroupB.filter((t) => t !== target);
          if (data.me === matches.target)
            data.isForsakenGroupA = true;
          else
            data.forsakenGroupA.push(matches.target);
        }

        if (id === headMarkerData['stackPath'])
          data.pathOfLightStackPlayers.push(target);
      },
    },
    {
      id: 'DMU P2 Path of Light Towers 1',
      // First Tower:
      // 2 Soak markers
      // 3 Cone markers (same role)
      // 3 Spread markers (same role)
      // If not marked for soak, check role of soak marked players, if matches
      // player, add to output. Player will then know if they need to soak
      // Unfortunately we do not know partners until the first tower is taken
      type: 'HeadMarker',
      netRegex: {
        id: [
          headMarkerData['stackPath'],
          headMarkerData['conePath'],
          headMarkerData['spreadPath'],
        ],
        capture: true,
      },
      condition: (data, matches) => {
        return data.me === matches.target && data.pathOfLightCounter === 1;
      },
      delaySeconds: 0.1, // Delay for party headmarker collect
      durationSeconds: 9,
      infoText: (data, matches, output) => {
        const id = matches.id;
        const marker = forsakenHeadmarkerIdToName[id];
        if (marker === undefined)
          return;
        const num = output.num!({ num: data.pathOfLightCounter });
        const config = data.triggerSetConfig.forsaken;

        if (marker === 'stack') {
          // These players must get a tower
          if (config !== 'none') {
            if (data.role === 'healer' || data.role === 'tank')
              return output.stackOnYouTower!({
                num: num,
                tower: output.leftTower!(),
                marker: output.stackOnYouLocation!({
                  stack: output.stackOnYou!(),
                  location: output.outerHitbox!(),
                }),
              });
            return output.stackOnYouTower!({
              num: num,
              tower: output.rightTower!(),
              marker: output.stackOnYouLocation!({
                stack: output.stackOnYou!(),
                location: output.innerHitbox!(),
              }),
            });
          }

          // Assuming no strategy avoids stack soaking tower in first set
          return output.stackOnYouTower!({
            num: num,
            tower: output.tower!(),
            marker: output.stackOnYou!(),
          });
        }

        const stack1 = data.pathOfLightStackPlayers[0] ?? 'unknown';
        const stack2 = data.pathOfLightStackPlayers[1] ?? 'unknown';
        const stack1IsDPS = data.party.isDPS(stack1);
        const stack2IsDPS = data.party.isDPS(stack2);
        const myRoleIsDPS = data.party.isDPS(data.me);

        // If both stack players are the same role, output both players
        // This would be a non-standard composition
        if (myRoleIsDPS === stack1IsDPS && myRoleIsDPS === stack2IsDPS) {
          const players = data.pathOfLightStackPlayers.map(
            (player) => {
              return data.party.member(player);
            },
          );
          const msg = players?.join(', ');
          return output.markerOnYouStacksOnPlayers!({
            num: num,
            marker: output[marker]!(),
            stacks: output.stacksOnPlayers!({ players: msg }),
          });
        }

        // Our partner will be the role that matches us
        // If not, then assuredly the strategy used something like conga line for each role
        const possiblePartner = data.party.member(myRoleIsDPS === stack1IsDPS ? stack1 : stack2);
        return output.markerOnYouStacksOnPlayers!({
          num: num,
          marker: output[marker]!(),
          stacks: output.stackOnPlayer!({ player: possiblePartner }),
        });
      },
      outputStrings: forsakenOutputStrings,
    },
    {
      id: 'DMU P2 Path of Light Counter',
      // Used to track which step of the paths we are own
      // 4 Players soak Odd Towers, 4 Players soak Even Towers
      // Headmarkers get applied to those hit ~0.5s after
      type: 'Ability',
      netRegex: { id: 'BABE', source: 'Kefka', capture: false },
      suppressSeconds: 1,
      run: (data) => data.pathOfLightCounter = data.pathOfLightCounter + 1,
    },
    {
      id: 'DMU P2 Path of Light Towers 2',
      // Expecting 2 Cones and 2 Spreads soak towers
      //
      // Headmarkers come out ~2s before Future's/Past's End
      type: 'HeadMarker',
      netRegex: {
        id: [
          headMarkerData['stackPath'],
          headMarkerData['conePath'],
          headMarkerData['spreadPath'],
        ],
        capture: false,
      },
      condition: (data) => data.pathOfLightCounter === 2,
      delaySeconds: 0.1, // Delay for party headmarker collect
      durationSeconds: 9,
      suppressSeconds: 1,
      infoText: (data, _matches, output) => {
        const playerHeadmarkers = data.forsakenPlayerHeadmarkers;
        const num = output.num!({ num: data.pathOfLightCounter });
        const marker = playerHeadmarkers[data.me] ?? 'unknown'; // Current headmarker
        const config = data.triggerSetConfig.forsaken;
        const isForsakenGroupA = data.isForsakenGroupA;

        // Modified ABBA and Kroxy-Rinon Baits
        if (
          (!isForsakenGroupA && config === 'kroxy-rinon') ||
          (isForsakenGroupA && config === 'abba')
        ) {
          if (data.role === 'healer')
            return output.baitLeftConeLeftEvens!({
              num: num,
            });
          if (data.role === 'tank')
            return output.baitCloneOppositeTowers!({
              num: num,
            });
          // DPS Unknown party composition
          return output.bait!({
            num: num,
          });
        }

        // ABBA (unmodified) and AAAABBBB, Baits
        if (config === 'bowtie' && !data.isForsakenGroupA) {
          // Group A Avoids Towers (ABBA)
          // Group B Avoids Towers (AAAABBBB)
          return output.mechsBowtie!({
            num: num,
            mech1: output.beNear!(),
            mech2: output.avoid!(),
          });
        }

        // If someone has stack from beginning
        if (
          (config !== 'none') &&
          (marker === 'stack' || marker === 'unknown')
        )
          return;

        // Modified ABBA and Kroxy-Rinon Tower Soaks
        if (
          (isForsakenGroupA && config === 'kroxy-rinon') ||
          (!isForsakenGroupA && config === 'abba')
        ) {
          // Spread Players have to be far in the tower, cones need to bait end
          const nearFar = marker === 'spread'
            ? output.beFar!()
            : output.beNear!();

          switch (data.role) {
            case 'healer':
              return output.markerOnYouTowerEvens!({
                num: num,
                marker: output[marker]!(),
                tower: output.leftTower!(),
                nearfar: nearFar,
              });
            default: {
              const group = config === 'kroxy-rinon'
                ? data.forsakenGroupA
                : data.forsakenGroupB;
              const pMarker = getHTMRPartnerMarker(data, group);

              // Could not get priority
              if (pMarker === 'unknown')
                break;
              if (data.role === 'tank')
                return output.markerOnYouTowerEvens!({
                  num: num,
                  marker: output[marker]!(),
                  tower: pMarker === marker
                    ? output.rightTower!()
                    : output.leftTower!(),
                  nearfar: nearFar,
                });

              if (Util.isMeleeDpsJob(data.job))
                return output.markerOnYouTowerEvens!({
                  num: num,
                  marker: output[marker]!(),
                  tower: pMarker === marker
                    ? output.leftTower!()
                    : output.rightTower!(),
                  nearfar: nearFar,
                });

              // Ranged DPS highest priority right
              return output.markerOnYouTowerEvens!({
                num: num,
                marker: output[marker]!(),
                tower: output.rightTower!(),
                nearfar: nearFar,
              });
            }
          }
          // Unable to determine priority
          return output.markerOnYouTowerEvens!({
            num: num,
            marker: output[marker]!(),
            tower: output.tower!(),
            nearfar: nearFar,
          });
        }

        // ABBA (unmodified) and AAAABBBB, Soaks
        if (config === 'bowtie' && isForsakenGroupA) {
          // Tower soakers don't bait ends
          // Group B Soaks Towers (ABBA)
          // Group A Soaks Towers (AAAA)
          const group = data.forsakenGroupA;
          // Partner is whoever has the same marker
          const partner = playerHeadmarkers[group[0] ?? 0] === marker
            ? group[0]
            : playerHeadmarkers[group[1] ?? 0] === marker
            ? group[1]
            : group[2]; // Or unknown matched
          const name = data.party.member(partner);
          if (marker === 'spread')
            return output.mechs3Bowtie!({
              num: num,
              mech1: output.rightTower!(),
              mech2: output.spreadWithPlayer!({ player: name }),
              mech3: output.outOfHitbox!(),
            });
          if (marker === 'cone')
            return output.mechs3Bowtie!({
              num: num,
              mech1: output.leftTower!(),
              mech2: output.baitConeFromPlayer!({ player: name }),
              mech3: output.outOfHitbox!(),
            });
        }

        // No strategy selected
        // Many options: Tower, Bait Cone, Share Stack?
        return output.mechsNoStrategy!({
          num: num,
          marker: output[marker]!(),
          mechs: output.towerOrBeNear!({
            tower: output.tower!(),
            near: output.beNear!(),
          }),
        });
      },
      outputStrings: forsakenOutputStrings,
    },
    {
      id: 'DMU P2 Future\'s End/Past\'s End (Early)',
      // There are four end casts
      // This output will need to be short as in 1.4s another trigger will fire
      type: 'StartsUsing',
      netRegex: { id: ['BAD2', 'BAD3'], source: 'Kefka', capture: true },
      infoText: (_data, matches, output) => {
        return matches.id === 'BAD2' ? output.future!() : output.past!();
      },
      outputStrings: {
        future: {
          en: 'Future',
          de: 'Zukunft',
          fr: 'Futur',
          cn: '未来',
          ko: '미래',
        },
        past: {
          en: 'Past',
          de: 'Vergangenheit',
          fr: 'Passé',
          cn: '过去',
          ko: '과거',
        },
      },
    },
    {
      id: 'DMU P2 All Things Ending Baits',
      // Using the following spells for timing:
      // BAD2 Future's End => Need to bait BADC All Things Ending
      // BAD3 Past's End => Need to bait BADD All Things Ending
      // There are four end casts, each 10s apart
      // BAD2 and BAD3 are the castbar, damage doesn't go out until later
      // TODO: Get Tower Locations
      type: 'Ability',
      netRegex: { id: ['BAD2', 'BAD3'], source: 'Kefka', capture: true },
      delaySeconds: 1.7, // Time until headmarker and future/past damage
      alertText: (data, matches, output) => {
        const isFuture = matches.id === 'BAD2';
        const count = data.pathOfLightCounter;
        const playerHeadmarkers = data.forsakenPlayerHeadmarkers;
        const marker = playerHeadmarkers[data.me] ?? 'unknown'; // Current headmarker
        const config = data.triggerSetConfig.forsaken;
        const isForsakenGroupA = data.isForsakenGroupA;

        const time = isFuture ? output.future!() : output.past!();
        if (count === 3) {
          // Stacks should soak towers
          if (marker === 'stack') {
            if (
              (
                isForsakenGroupA && (config === 'kroxy-rinon' || config === 'bowtie')
              ) ||
              (!isForsakenGroupA && config === 'abba')
            ) {
              switch (data.role) {
                case 'healer':
                  return output.baitThenMarkerTower!({
                    bait: time,
                    marker: output[marker]!(),
                    tower: output.leftTower!(),
                  });
                default: {
                  const group = config === 'kroxy-rinon'
                    ? data.forsakenGroupA
                    : data.forsakenGroupB;
                  const pMarker = getHTMRPartnerMarker(data, group);

                  // Could not get priority
                  if (pMarker === 'unknown')
                    break; // Fallback to none config
                  if (data.role === 'tank')
                    return output.baitThenMarkerTower!({
                      bait: time,
                      marker: output[marker]!(),
                      tower: pMarker === marker
                        ? output.rightTower!()
                        : output.leftTower!(),
                    });

                  if (Util.isMeleeDpsJob(data.job))
                    return output.baitThenMarkerTower!({
                      bait: time,
                      marker: output[marker]!(),
                      tower: pMarker === marker
                        ? output.leftTower!()
                        : output.rightTower!(),
                    });

                  // Ranged is highest priority right
                  return output.baitThenMarkerTower!({
                    bait: time,
                    marker: output[marker]!(),
                    tower: output.rightTower!(),
                  });
                }
              }
            }
            // None config
            // Need to know for priority
            const players = data.pathOfLightStackPlayers.map(
              (player) => {
                if (player === data.me)
                  return output.you!();
                return data.party.member(player);
              },
            );
            const msg = players?.join(', ');

            // Assuming none config soaks
            return output.baitThenStacks!({
              bait: time,
              stacks: output.stacksOnPlayers!({ players: msg }),
            });
          }

          // Tower soakers, non stack markers
          if (
            (
              isForsakenGroupA && (config === 'kroxy-rinon' || config === 'bowtie')
            ) ||
            (!isForsakenGroupA && config === 'abba')
          ) {
            return output.baitThenMarkerTower!({
              bait: time,
              marker: output[marker]!(),
              tower: marker === 'cone'
                ? output.leftTower!()
                : output.rightTower!(),
            });
          }

          // Baits and Stacks
          if (
            (
              !isForsakenGroupA && (config === 'kroxy-rinon' || config === 'bowtie')
            ) ||
            (isForsakenGroupA && config === 'abba')
          ) {
            // So long as it is standard party composition...
            if (data.role === 'tank')
              return output.baitThenMech!({
                bait: time,
                mech: output.leftStack!(),
              });
            if (data.role === 'healer')
              return output.baitThenMech!({
                bait: time,
                mech: output.leftBaitOut!(),
              });
            // 2 DPS in stack
            return output.baitThenMech!({
              bait: time,
              mech: output.rightStack!(),
            });
          }

          // No config
          return output.baitThenMarker!({
            bait: time,
            marker: output[marker]!(),
          });
        } else if (count === 5) {
          // Baits and Stacks
          if (
            (isForsakenGroupA && config === 'kroxy-rinon') ||
            (!isForsakenGroupA && config === 'abba')
          ) {
            // So long as it is standard party composition...
            if (data.role === 'tank')
              return output.baitThenMech!({
                bait: time,
                mech: output.leftStack!(),
              });
            if (data.role === 'healer')
              return output.baitThenMech!({
                bait: time,
                mech: output.leftBaitOut!(),
              });
            // 2 DPS in stack
            return output.baitThenMech!({
              bait: time,
              mech: output.rightStack!(),
            });
          }

          if (config === 'bowtie') {
            // Bowtie has people bait cones, but cones could bait eachother if they wanted
            if (!isForsakenGroupA) {
              return output.baitThenMarkerTower!({
                bait: time,
                marker: output[marker]!(),
                tower: marker === 'cone'
                  ? output.leftTower!()
                  : output.rightTower!(),
              });
            }
            if (data.role === 'tank')
              return output.baitThenMech!({
                bait: time,
                mech: output.leftBaitLeftBowtie!(),
              });
            if (data.role === 'healer')
              return output.baitThenMech!({
                bait: time,
                mech: output.leftBaitOutBowtie!(),
              });
            // 2 DPS in spread
            return output.baitThenMech!({
              bait: time,
              mech: output.getHitRightSpreadBowtie!(),
            });
          }

          // Tower Soaks
          // In AAAABBBB, there is no stack
          if (marker === 'stack') {
            if (config !== 'none') {
              switch (data.role) {
                case 'healer':
                  return output.baitThenMarkerTower!({
                    bait: time,
                    marker: output[marker]!(),
                    tower: output.leftTower!(),
                  });
                default: {
                  const group = config === 'abba' ? data.forsakenGroupA : data.forsakenGroupB;
                  const pMarker = getHTMRPartnerMarker(data, group);

                  // Could not get priority
                  if (pMarker === 'unknown')
                    break; // Fallback to none config
                  if (data.role === 'tank')
                    return output.baitThenMarkerTower!({
                      bait: time,
                      marker: output[marker]!(),
                      tower: pMarker === marker
                        ? output.rightTower!()
                        : output.leftTower!(),
                    });

                  if (Util.isMeleeDpsJob(data.job))
                    return output.baitThenMarkerTower!({
                      bait: time,
                      marker: output[marker]!(),
                      tower: pMarker === marker
                        ? output.leftTower!()
                        : output.rightTower!(),
                    });

                  // Ranged is highest priority right
                  return output.baitThenMarkerTower!({
                    bait: time,
                    marker: output[marker]!(),
                    tower: output.rightTower!(),
                  });
                }
              }
            }
            // None config
            // Need to know for priority
            const players = data.pathOfLightStackPlayers.map(
              (player) => {
                if (player === data.me)
                  return output.you!();
                return data.party.member(player);
              },
            );
            const msg = players?.join(', ');

            // Assuming none config soaks
            return output.baitThenStacks!({
              bait: time,
              stacks: output.stacksOnPlayers!({ players: msg }),
            });
          }

          // This ends up being Group B || Group A for respective config
          if (config === 'kroxy-rinon' || config === 'abba') {
            return output.baitThenMarkerTower!({
              bait: time,
              marker: output[marker]!(),
              tower: marker === 'cone'
                ? output.leftTower!()
                : output.rightTower!(),
            });
          }

          // No config
          return output.baitThenMarker!({
            bait: time,
            marker: output[marker]!(),
          });
        } else if (count === 7) {
          if (isForsakenGroupA && config !== 'none') {
            // So long as it is standard party composition...
            if (data.role === 'tank')
              return output.baitThenMech!({
                bait: time,
                mech: output.leftStack!(),
              });
            if (data.role === 'healer')
              return output.baitThenMech!({
                bait: time,
                mech: output.leftBaitOut!(),
              });
            // 2 DPS in stack
            return output.baitThenMech!({
              bait: time,
              mech: output.rightStack!(),
            });
          }
          if (marker === 'stack') {
            if (config !== 'none') {
              switch (data.role) {
                case 'healer':
                  return output.baitThenMarkerTower!({
                    bait: time,
                    marker: output[marker]!(),
                    tower: output.leftTower!(),
                  });
                default: {
                  const pMarker = getHTMRPartnerMarker(data, data.forsakenGroupB);

                  // Could not get priority
                  if (pMarker === 'unknown')
                    break; // Fallback to none config
                  if (data.role === 'tank')
                    return output.baitThenMarkerTower!({
                      bait: time,
                      marker: output[marker]!(),
                      tower: pMarker === marker
                        ? output.rightTower!()
                        : output.leftTower!(),
                    });

                  if (Util.isMeleeDpsJob(data.job))
                    return output.baitThenMarkerTower!({
                      bait: time,
                      marker: output[marker]!(),
                      tower: pMarker === marker
                        ? output.leftTower!()
                        : output.rightTower!(),
                    });

                  // Ranged is highest priority right
                  return output.baitThenMarkerTower!({
                    bait: time,
                    marker: output[marker]!(),
                    tower: output.rightTower!(),
                  });
                }
              }
            }
            // None config
            // Need to know for priority
            const players = data.pathOfLightStackPlayers.map(
              (player) => {
                if (player === data.me)
                  return output.you!();
                return data.party.member(player);
              },
            );
            const msg = players?.join(', ');

            // Assuming none config soaks
            return output.baitThenStacks!({
              bait: time,
              stacks: output.stacksOnPlayers!({ players: msg }),
            });
          }
          if (config !== 'none')
            return output.baitThenMarkerTower!({
              bait: time,
              marker: output[marker]!(),
              tower: marker === 'cone'
                ? output.leftTower!()
                : output.rightTower!(),
            });
          // No config
          return output.baitThenMarker!({
            bait: time,
            marker: output[marker]!(),
          });
        }
        return isFuture
          ? output.lastFuture!({ action: output.behind!() })
          : output.lastPast!({ action: output.stay!() });
      },
      outputStrings: {
        tower: Outputs.getTowers,
        behind: Outputs.getBehind,
        cone: {
          en: 'Cone on YOU',
          de: 'Kegel auf DIR',
          fr: 'Cône sur VOUS',
          cn: '扇形点名',
          ko: '나에게 부채꼴',
        },
        spread: {
          en: 'Spread on YOU',
          de: 'Verteilen auf DIR',
          fr: 'Dispersion sur VOUS',
          cn: '分散点名',
          ko: '나에게 산개징',
        },
        stack: Outputs.stackOnYou,
        you: {
          en: 'YOU',
          de: 'DIR',
          fr: 'VOUS',
          cn: '你',
          ko: '나',
        },
        stacksOnPlayers: {
          en: 'Stacks on ${players}',
          de: 'Sammeln auf ${players}',
          fr: 'Packages sur ${players}',
          cn: '分摊点${players}',
          ko: '${players}에게 쉐어',
        },
        stay: {
          en: 'Stay',
          de: 'Bleib stehen',
          fr: 'Restez',
          cn: '停',
          ko: '대기',
          tc: '停',
        },
        leftTower: {
          en: 'Left Tower',
          de: 'Linker Turm',
          fr: 'Tour gauche',
          cn: '左塔',
          ko: '왼쪽 탑',
        },
        rightTower: {
          en: 'Right Tower',
          de: 'Rechter Turm',
          fr: 'Tour droite',
          cn: '右塔',
          ko: '오른쪽 탑',
        },
        leftStack: {
          en: 'Left Stack',
          de: 'Links sammeln',
          fr: 'Package gauche',
          cn: '左分摊',
          ko: '왼쪽 쉐어',
        },
        rightStack: {
          en: 'Right Stack',
          de: 'Rechts sammeln',
          fr: 'Package droite',
          cn: '右分摊',
          ko: '오른쪽 쉐어',
        },
        leftBaitOut: {
          en: 'Left Bait Out',
          de: 'Links nach außen ködern',
          fr: 'Attirez à gauche, extérieur',
          cn: '左侧向外引导',
          ko: '왼쪽 유도 바깥으로',
        },
        baitOrStack: {
          en: 'Bait/Stack',
          de: 'Ködern/Sammeln',
          fr: 'Attirez/Package',
          cn: '引导/分摊',
          ko: '유도/쉐어',
        },
        future: {
          en: 'Bait opposite Towers',
          de: 'Gegenüber der Türme ködern',
          fr: 'Attirez à l\'opposé des tours',
          cn: '向塔的反方向引导',
          ko: '탑 반대쪽으로 유도',
        },
        past: {
          en: 'Bait between Towers',
          de: 'Zwischen den Türmen ködern',
          fr: 'Attirez entre les tours',
          cn: '向塔之间引导',
          ko: '탑 사이로 유도',
        },
        baitThenMarker: {
          en: '${bait} => ${marker}',
          de: '${bait} => ${marker}',
          fr: '${bait} => ${marker}',
          cn: '${bait} => ${marker}',
          ko: '${bait} => ${marker}',
        },
        baitThenMech: {
          en: '${bait} => ${mech}',
          de: '${bait} => ${mech}',
          fr: '${bait} => ${mech}',
          cn: '${bait} => ${mech}',
          ko: '${bait} => ${mech}',
        },
        baitThenMarkerTower: {
          en: '${bait} => ${marker} ${tower}',
          de: '${bait} => ${marker} ${tower}',
          fr: '${bait} => ${marker} ${tower}',
          cn: '${bait} => ${marker} ${tower}',
          ko: '${bait} => ${marker} ${tower}',
        },
        baitThenTower: {
          en: '${bait} => ${tower}',
          de: '${bait} => ${tower}',
          fr: '${bait} => ${tower}',
          cn: '${bait} => ${tower}',
          ko: '${bait} => ${tower}',
        },
        baitThenStacks: {
          en: '${bait} => ${stacks}',
          de: '${bait} => ${stacks}',
          fr: '${bait} => ${stacks}',
          cn: '${bait} => ${stacks}',
          ko: '${bait} => ${stacks}',
        },
        lastFuture: {
          en: 'Bait => ${action}',
          de: 'Ködern => ${action}',
          fr: 'Attirez => ${action}',
          cn: '引导 => ${action}',
          ko: '유도 => ${action}',
        },
        lastPast: {
          en: 'Bait => ${action}',
          de: 'Ködern => ${action}',
          fr: 'Attirez => ${action}',
          cn: '引导 => ${action}',
          ko: '유도 => ${action}',
        },
        getHitRightSpreadBowtie: {
          en: 'Hit by Right Spread',
          de: 'Rechte Verteilung abbekommen',
          fr: 'Touché par la dispersion droite',
          cn: '吃右侧分散',
          ko: '오른쪽 산개 맞기',
        },
        leftBaitLeftBowtie: {
          en: 'Left Bait Left',
          de: 'Links nach links ködern',
          fr: 'Attirez à gauche, gauche',
          cn: '左侧向左引导',
          ko: '왼쪽 유도 왼쪽으로',
        },
        leftBaitOutBowtie: {
          en: 'Left Bait Out',
          de: 'Links nach außen ködern',
          fr: 'Attirez à gauche, extérieur',
          cn: '左侧向外引导',
          ko: '왼쪽 유도 바깥으로',
        },
      },
    },
    {
      id: 'DMU P2 Path of Light Towers 3',
      // BADC All Things Ending (Future)
      // BADD All Things Ending (Past)
      // Expecting 2 Stacks, 1 Cone, and 1 Spread soak towers
      type: 'StartsUsing',
      netRegex: { id: ['BADC', 'BADD'], source: 'Kefka', capture: false },
      condition: (data) => data.pathOfLightCounter === 3,
      suppressSeconds: 1,
      alertText: (data, _matches, output) => {
        const playerHeadmarkers = data.forsakenPlayerHeadmarkers;
        const num = output.num!({ num: data.pathOfLightCounter });
        const marker = playerHeadmarkers[data.me] ?? 'unknown'; // Current headmarker
        const config = data.triggerSetConfig.forsaken;
        const isForsakenGroupA = data.isForsakenGroupA;

        // Stacks should soak towers
        if (marker === 'stack') {
          if (
            (
              isForsakenGroupA && (config === 'kroxy-rinon' || config === 'bowtie')
            ) ||
            (!isForsakenGroupA && config === 'abba') ||
            (config === 'none')
          ) {
            switch (data.role) {
              case 'healer':
                return output.markerOnYouTowerOdds!({
                  num: num,
                  marker: output[marker]!(),
                  tower: output.leftTower!(),
                  nearfar: output.outerHitbox!(),
                });
              default: {
                const group = config === 'kroxy-rinon'
                  ? data.forsakenGroupA
                  : data.forsakenGroupB;
                const pMarker = getHTMRPartnerMarker(data, group);

                // Could not get priority
                if (pMarker === 'unknown')
                  break; // Fallback to none config
                if (data.role === 'tank')
                  return output.markerOnYouTowerOdds!({
                    num: num,
                    marker: output[marker]!(),
                    tower: pMarker === marker
                      ? output.rightTower!()
                      : output.leftTower!(),
                    nearfar: pMarker === marker
                      ? output.innerHitbox!()
                      : output.outerHitbox!(),
                  });

                if (Util.isMeleeDpsJob(data.job))
                  return output.markerOnYouTowerOdds!({
                    num: num,
                    marker: output[marker]!(),
                    tower: pMarker === marker
                      ? output.leftTower!()
                      : output.rightTower!(),
                    nearfar: pMarker === marker
                      ? output.outerHitbox!()
                      : output.innerHitbox!(),
                  });

                // Ranged is highest priority right
                return output.markerOnYouTowerOdds!({
                  num: num,
                  marker: output[marker]!(),
                  tower: output.rightTower!(),
                  nearfar: output.innerHitbox!(),
                });
              }
            }
          }
          // None config
          // Need to know for priority
          const players = data.pathOfLightStackPlayers.map(
            (player) => {
              if (player === data.me)
                return output.you!();
              return data.party.member(player);
            },
          );
          const msg = players?.join(', ');

          // Assuming none config soaks
          return output.stacksOnPlayersTower!({
            num: num,
            stack: output.stacksOnPlayers!({ players: msg }),
            tower: output.tower!(),
          });
        }

        // Tower soakers, non stack markers
        if (
          (
            isForsakenGroupA && (config === 'kroxy-rinon' || config === 'bowtie')
          ) ||
          (!isForsakenGroupA && config === 'abba')
        ) {
          return output.markerOnYouTowerOdds!({
            num: num,
            marker: output[marker]!(),
            tower: marker === 'cone'
              ? output.leftTower!()
              : output.rightTower!(),
            nearfar: output.beFar!(),
          });
        }

        // Baits and Stacks
        if (
          (
            !isForsakenGroupA && (config === 'kroxy-rinon' || config === 'bowtie')
          ) ||
          (isForsakenGroupA && config === 'abba')
        ) {
          // So long as it is standard party composition...
          if (data.role === 'tank')
            return output.leftStack!({
              num: num,
            });
          if (data.role === 'healer')
            return output.baitLeftConeOutOdds!({
              num: num,
            });
          // 2 DPS in stack
          return output.rightStack!({
            num: num,
          });
        }

        // No strategy selected
        return output.markerOnYouNoStrategy!({
          num: num,
          marker: output[marker]!(),
        });
      },
      outputStrings: forsakenOutputStrings,
    },
    {
      id: 'DMU P2 Path of Light Towers 4',
      // This set should not contain stack markers
      // If stacks exist, they came from first set
      // Expecting 2 Cones and 2 Spreads soak towers
      //
      // Headmarkers come out ~2s before Future's/Past's End
      type: 'HeadMarker',
      netRegex: {
        id: [
          headMarkerData['stackPath'],
          headMarkerData['conePath'],
          headMarkerData['spreadPath'],
        ],
        capture: false,
      },
      condition: (data) => data.pathOfLightCounter === 4,
      delaySeconds: 0.1, // Delay for party headmarker collect
      durationSeconds: 9,
      suppressSeconds: 1,
      infoText: (data, _matches, output) => {
        const playerHeadmarkers = data.forsakenPlayerHeadmarkers;
        const num = output.num!({ num: data.pathOfLightCounter });
        const marker = playerHeadmarkers[data.me] ?? 'unknown'; // Current headmarker
        const config = data.triggerSetConfig.forsaken;
        const isForsakenGroupA = data.isForsakenGroupA;

        // Baits
        if (
          (isForsakenGroupA && config === 'kroxy-rinon') ||
          (!isForsakenGroupA && config === 'abba')
        ) {
          if (data.role === 'healer')
            return output.baitLeftConeLeftEvens!({
              num: num,
            });
          if (data.role === 'tank')
            return output.baitCloneOppositeTowers!({
              num: num,
            });
          // DPS Unknown party composition
          return output.bait!({
            num: num,
          });
        }

        // AAAABBBB, Baits
        if (config === 'bowtie' && !isForsakenGroupA) {
          // Group B Avoids Towers
          return output.mechsBowtie!({
            num: num,
            mech1: output.beNear!(),
            mech2: output.avoid!(),
          });
        }

        // If someone has stack from beginning
        if (
          (config !== 'none') &&
          (marker === 'stack' || marker === 'unknown')
        )
          return;

        // AAAABBBB, Soaks
        if (config === 'bowtie' && isForsakenGroupA) {
          // Tower soakers don't bait ends
          // Group A Soaks Towers
          const group = data.forsakenGroupA;
          // Partner is whoever has the same marker
          const partner = playerHeadmarkers[group[0] ?? 0] === marker
            ? group[0]
            : playerHeadmarkers[group[1] ?? 0] === marker
            ? group[1]
            : group[2]; // Or unknown matched
          const name = data.party.member(partner);
          if (marker === 'spread')
            return output.mechs3Bowtie!({
              num: num,
              mech1: output.rightTower!(),
              mech2: output.spreadWithPlayer!({ player: name }),
              mech3: output.outOfHitbox!(),
            });
          if (marker === 'cone')
            return output.mechs3Bowtie!({
              num: num,
              mech1: output.leftTower!(),
              mech2: output.baitConeFromPlayer!({ player: name }),
              mech3: output.outOfHitbox!(),
            });
        }

        // Tower Soaks
        if (config === 'kroxy-rinon' || config === 'abba') {
          // Spread Players have to be far in the tower, cones need to bait end
          const nearFar = marker === 'spread'
            ? output.beFar!()
            : output.beNear!();

          switch (data.role) {
            case 'healer':
              return output.markerOnYouTowerEvens!({
                num: num,
                marker: output[marker]!(),
                tower: output.leftTower!(),
                nearfar: nearFar,
              });
            default: {
              const pMarker = getHTMRPartnerMarker(data, data.forsakenGroupB);

              // Could not get priority
              if (pMarker === 'unknown')
                break;
              if (data.role === 'tank')
                return output.markerOnYouTowerEvens!({
                  num: num,
                  marker: output[marker]!(),
                  tower: pMarker === marker
                    ? output.rightTower!()
                    : output.leftTower!(),
                  nearfar: nearFar,
                });

              if (Util.isMeleeDpsJob(data.job))
                return output.markerOnYouTowerEvens!({
                  num: num,
                  marker: output[marker]!(),
                  tower: pMarker === marker
                    ? output.leftTower!()
                    : output.rightTower!(),
                  nearfar: nearFar,
                });

              // Ranged DPS highest priority right
              return output.markerOnYouTowerEvens!({
                num: num,
                marker: output[marker]!(),
                tower: output.rightTower!(),
                nearfar: nearFar,
              });
            }
          }
          // Unable to determine priority
          return output.markerOnYouTowerEvens!({
            num: num,
            marker: output[marker]!(),
            tower: output.tower!(),
            nearfar: nearFar,
          });
        }

        // No strategy selected
        // Many options: Tower, Bait Cone, Share Stack?
        return output.mechsNoStrategy!({
          num: num,
          marker: output[marker]!(),
          mechs: output.towerOrBeNear!({
            tower: output.tower!(),
            near: output.beNear!(),
          }),
        });
      },
      outputStrings: forsakenOutputStrings,
    },
    {
      id: 'DMU P2 Path of Light Towers 5',
      // BADC All Things Ending (Future)
      // BADD All Things Ending (Past)
      // Expecting 2 Stacks, 1 Cone, and 1 Spread soak towers
      // However, AAAABBBB has 2 Cones and 2 Spreads soak towers
      type: 'StartsUsing',
      netRegex: { id: ['BADC', 'BADD'], source: 'Kefka', capture: false },
      condition: (data) => data.pathOfLightCounter === 5,
      suppressSeconds: 1,
      alertText: (data, _matches, output) => {
        const playerHeadmarkers = data.forsakenPlayerHeadmarkers;
        const num = output.num!({ num: data.pathOfLightCounter });
        const marker = playerHeadmarkers[data.me] ?? 'unknown'; // Current headmarker
        const config = data.triggerSetConfig.forsaken;
        const isForsakenGroupA = data.isForsakenGroupA;

        // Baits and Stacks
        if (
          (isForsakenGroupA && config === 'kroxy-rinon') ||
          (!isForsakenGroupA && config === 'abba')
        ) {
          // So long as it is standard party composition...
          if (data.role === 'tank')
            return output.leftStack!({
              num: num,
            });
          if (data.role === 'healer')
            return output.baitLeftConeOutOdds!({
              num: num,
            });
          return output.rightStack!({
            num: num,
          });
        }

        if (config === 'bowtie') {
          // Bowtie has  people bait cones, but cones could bait eachother if they wanted
          if (!isForsakenGroupA) {
            return output.markerOnYouTowerOdds!({
              num: num,
              marker: output[marker]!(),
              tower: marker === 'cone'
                ? output.leftTower!()
                : output.rightTower!(),
              nearfar: output.beFar!(),
            });
          }
          if (data.role === 'tank')
            return output.baitLeftConeLeftBowtie!({
              num: num,
            });
          if (data.role === 'healer')
            return output.baitLeftConeOutBowtie!({
              num: num,
            });
          return output.getHitBySpreadRightBowtie!({
            num: num,
          });
        }

        // Tower Soaks
        // In AAAABBBB, there is no stack
        if (marker === 'stack') {
          if (config !== 'none') {
            switch (data.role) {
              case 'healer':
                return output.markerOnYouTowerOdds!({
                  num: num,
                  marker: output[marker]!(),
                  tower: output.leftTower!(),
                  nearfar: output.outerHitbox!(),
                });
              default: {
                const group = config === 'abba'
                  ? data.forsakenGroupA
                  : data.forsakenGroupB;
                const pMarker = getHTMRPartnerMarker(data, group);

                // Could not get priority
                if (pMarker === 'unknown')
                  break; // Fallback to none config
                if (data.role === 'tank')
                  return output.markerOnYouTowerOdds!({
                    num: num,
                    marker: output[marker]!(),
                    tower: pMarker === marker
                      ? output.rightTower!()
                      : output.leftTower!(),
                    nearfar: pMarker === marker
                      ? output.innerHitbox!()
                      : output.outerHitbox!(),
                  });

                if (Util.isMeleeDpsJob(data.job))
                  return output.markerOnYouTowerOdds!({
                    num: num,
                    marker: output[marker]!(),
                    tower: pMarker === marker
                      ? output.leftTower!()
                      : output.rightTower!(),
                    nearfar: pMarker === marker
                      ? output.outerHitbox!()
                      : output.innerHitbox!(),
                  });

                // Ranged is highest priority right
                return output.markerOnYouTowerOdds!({
                  num: num,
                  marker: output[marker]!(),
                  tower: output.rightTower!(),
                  nearfar: output.innerHitbox!(),
                });
              }
            }
          }
          // None config
          // Need to know for priority
          const players = data.pathOfLightStackPlayers.map(
            (player) => {
              if (player === data.me)
                return output.you!();
              return data.party.member(player);
            },
          );
          const msg = players?.join(', ');

          // Assuming none config soaks
          return output.stacksOnPlayersTower!({
            num: num,
            stack: output.stacksOnPlayers!({ players: msg }),
            tower: output.tower!(),
          });
        }

        // This ends up being Group B || Group A for respective config
        if (config === 'kroxy-rinon' || config === 'abba') {
          return output.markerOnYouTowerOdds!({
            num: num,
            marker: output[marker]!(),
            tower: marker === 'cone'
              ? output.leftTower!()
              : output.rightTower!(),
            nearfar: output.beFar!(),
          });
        }

        // No strategy
        if (marker === 'unknown')
          return output.baitConeOrStackNoStrategy!({
            num: num,
          });
        return output.markerOnYouNoStrategy!({
          num: num,
          marker: output[marker]!(),
        });
      },
      outputStrings: forsakenOutputStrings,
    },
    {
      id: 'DMU P2 Path of Light Towers 6',
      // Expecting 2 Cones and 2 Spreads soak towers
      //
      // Headmarkers come out ~2s before Future's/Past's End
      type: 'HeadMarker',
      netRegex: {
        id: [
          headMarkerData['stackPath'],
          headMarkerData['conePath'],
          headMarkerData['spreadPath'],
        ],
        capture: false,
      },
      condition: (data) => data.pathOfLightCounter === 6,
      delaySeconds: 0.1, // Delay for party headmarker collect
      durationSeconds: 9,
      suppressSeconds: 1,
      infoText: (data, _matches, output) => {
        const playerHeadmarkers = data.forsakenPlayerHeadmarkers;
        const num = output.num!({ num: data.pathOfLightCounter });
        const marker = playerHeadmarkers[data.me] ?? 'unknown'; // Current headmarker
        const config = data.triggerSetConfig.forsaken;
        const isForsakenGroupA = data.isForsakenGroupA;

        // Baits
        if (
          isForsakenGroupA &&
          (config === 'kroxy-rinon' || config === 'abba')
        ) {
          if (data.role === 'healer')
            return output.baitLeftConeLeftEvens!({
              num: num,
            });
          if (data.role === 'tank')
            return output.baitCloneOppositeTowers!({
              num: num,
            });
          // DPS Unknown party composition
          return output.bait!({
            num: num,
          });
        }

        if (config === 'bowtie') {
          // Group A Baits Ends
          if (isForsakenGroupA)
            return output.numBeNearSpreadBowtie!({
              num: num,
              near: output.beNear!(),
              spread: output.spreadBowtie!(),
            });

          // Tower soakers don't bait ends
          // Group B Soaks Towers
          const group = data.forsakenGroupB;
          // Partner is whoever has the same marker
          const partner = playerHeadmarkers[group[0] ?? 0] === marker
            ? group[0]
            : playerHeadmarkers[group[1] ?? 0] === marker
            ? group[1]
            : group[2]; // Or unknown matched
          const name = data.party.member(partner);
          if (marker === 'spread')
            return output.mechs3Bowtie!({
              num: num,
              mech1: output.rightTower!(),
              mech2: output.spreadWithPlayer!({ player: name }),
              mech3: output.outOfHitbox!(),
            });
          if (marker === 'cone')
            return output.mechs3Bowtie!({
              num: num,
              mech1: output.leftTower!(),
              mech2: output.baitConeFromPlayer!({ player: name }),
              mech3: output.outOfHitbox!(),
            });
        }

        // Group B
        if (config === 'kroxy-rinon' || config === 'abba') {
          // Spread Players have to be far in the tower, cones need to bait end
          const nearFar = marker === 'spread'
            ? output.beFar!()
            : output.beNear!();

          switch (data.role) {
            case 'healer':
              return output.markerOnYouTowerEvens!({
                num: num,
                marker: output[marker]!(),
                tower: output.leftTower!(),
                nearfar: nearFar,
              });
            default: {
              const pMarker = getHTMRPartnerMarker(data, data.forsakenGroupB);

              // Could not get priority
              if (pMarker === 'unknown')
                break;
              if (data.role === 'tank')
                return output.markerOnYouTowerEvens!({
                  num: num,
                  marker: output[marker]!(),
                  tower: pMarker === marker
                    ? output.rightTower!()
                    : output.leftTower!(),
                  nearfar: nearFar,
                });

              if (Util.isMeleeDpsJob(data.job))
                return output.markerOnYouTowerEvens!({
                  num: num,
                  marker: output[marker]!(),
                  tower: pMarker === marker
                    ? output.leftTower!()
                    : output.rightTower!(),
                  nearfar: nearFar,
                });

              // Ranged DPS highest priority right
              return output.markerOnYouTowerEvens!({
                num: num,
                marker: output[marker]!(),
                tower: output.rightTower!(),
                nearfar: nearFar,
              });
            }
          }
          // Unable to determine priority
          return output.markerOnYouTowerEvens!({
            num: num,
            marker: output[marker]!(),
            tower: output.tower!(),
            nearfar: nearFar,
          });
        }

        // No strategy selected
        // Many options: Tower, Bait Cone, Share Stack?
        if (marker === 'unknown')
          return output.baitNoStrategy!({
            num: num,
          });
        return output.mechsNoStrategy!({
          num: num,
          marker: output[marker]!(),
          mechs: output.towerOrBeNear!({
            tower: output.tower!(),
            near: output.beNear!(),
          }),
        });
      },
      outputStrings: forsakenOutputStrings,
    },
    {
      id: 'DMU P2 Path of Light Towers 7',
      // BADC All Things Ending (Future)
      // BADD All Things Ending (Past)
      // Expecting 2 Stacks, 1 Cone, and 1 Spread soak towers
      type: 'StartsUsing',
      netRegex: { id: ['BADC', 'BADD'], source: 'Kefka', capture: false },
      condition: (data) => data.pathOfLightCounter === 7,
      suppressSeconds: 1,
      alertText: (data, _matches, output) => {
        const playerHeadmarkers = data.forsakenPlayerHeadmarkers;
        const num = output.num!({ num: data.pathOfLightCounter });
        const marker = playerHeadmarkers[data.me] ?? 'unknown'; // Current headmarker
        const config = data.triggerSetConfig.forsaken;

        // Baits and Stacks
        if (data.isForsakenGroupA && config !== 'none') {
          // So long as it is standard party composition...
          if (data.role === 'tank')
            return output.leftStack!({
              num: num,
            });
          if (data.role === 'healer')
            return output.baitLeftConeOutOdds!({
              num: num,
            });
          return output.rightStack!({
            num: num,
          });
        }

        // Tower soaks
        if (marker === 'stack') {
          if (config !== 'none') {
            switch (data.role) {
              case 'healer':
                return output.markerOnYouTowerOdds!({
                  num: num,
                  marker: output[marker]!(),
                  tower: output.leftTower!(),
                  nearfar: output.outerHitbox!(),
                });
              default: {
                const pMarker = getHTMRPartnerMarker(data, data.forsakenGroupB);

                // Could not get priority
                if (pMarker === 'unknown')
                  break; // Fallback to none config
                if (data.role === 'tank')
                  return output.markerOnYouTowerOdds!({
                    num: num,
                    marker: output[marker]!(),
                    tower: pMarker === marker
                      ? output.rightTower!()
                      : output.leftTower!(),
                    nearfar: pMarker === marker
                      ? output.innerHitbox!()
                      : output.outerHitbox!(),
                  });

                if (Util.isMeleeDpsJob(data.job))
                  return output.markerOnYouTowerOdds!({
                    num: num,
                    marker: output[marker]!(),
                    tower: pMarker === marker
                      ? output.leftTower!()
                      : output.rightTower!(),
                    nearfar: pMarker === marker
                      ? output.outerHitbox!()
                      : output.innerHitbox!(),
                  });

                // Ranged is highest priority right
                return output.markerOnYouTowerOdds!({
                  num: num,
                  marker: output[marker]!(),
                  tower: output.rightTower!(),
                  nearfar: output.innerHitbox!(),
                });
              }
            }
          }
          // None config
          // Need to know for priority
          const players = data.pathOfLightStackPlayers.map(
            (player) => {
              if (player === data.me)
                return output.you!();
              return data.party.member(player);
            },
          );
          const msg = players?.join(', ');

          // Assuming none config soaks
          return output.stacksOnPlayersTower!({
            num: num,
            stack: output.stacksOnPlayers!({ players: msg }),
            tower: output.tower!(),
          });
        }

        // Cone/Stack Tower Soaks
        // Group B
        if (config !== 'none')
          return output.markerOnYouTowerOdds!({
            num: num,
            marker: output[marker]!(),
            tower: marker === 'cone'
              ? output.leftTower!()
              : output.rightTower!(),
            nearfar: output.beFar!(),
          });

        // No strategy
        if (marker === 'unknown')
          return output.baitConeOrStackNoStrategy!({
            num: num,
          });
        return output.markerOnYouNoStrategy!({
          num: num,
          marker: output[marker]!(),
        });
      },
      outputStrings: forsakenOutputStrings,
    },
    {
      id: 'DMU P2 Path of Light Towers 8',
      // Shouldn't be new headmarkers from previous towers
      // This set should not contain stack markers
      // Expecting 2 Cones and 2 Spreads soak towers
      // However AAAABBBB will have 4 Stacks soak towers
      //
      // Track based on tower soak or fail
      // BABF The River of Light
      // BAC0 Spelldriver
      // BAC1 Spellscatter
      // BAC2 Spellwave
      type: 'Ability',
      netRegex: {
        id: ['BABF', 'BAC0', 'BAC1', 'BAC2'],
        source: 'Kefka',
        capture: false,
      },
      condition: (data) => data.pathOfLightCounter === 8,
      delaySeconds: 0.1, // Delay for party headmarker collect
      durationSeconds: 9,
      suppressSeconds: 9999,
      infoText: (data, _matches, output) => {
        const playerHeadmarkers = data.forsakenPlayerHeadmarkers;
        const num = output.num!({ num: data.pathOfLightCounter });
        const marker = playerHeadmarkers[data.me] ?? 'unknown'; // Current headmarker
        const config = data.triggerSetConfig.forsaken;

        if (data.isForsakenGroupA) {
          // Tower Soaks for ABBABBA and AAABBBBA
          if (config === 'kroxy-rinon' || config === 'abba') {
            // This means player from A accidentally took tower previously
            if (marker === 'stack' || marker === 'unknown')
              return;

            // Spread Players have to be far in the tower, cones need to bait end
            const nearFar = marker === 'spread'
              ? output.beFar!()
              : output.beNear!();

            switch (data.role) {
              case 'healer':
                return output.markerOnYouTowerEvens!({
                  num: num,
                  marker: output[marker]!(),
                  tower: output.leftTower!(),
                  nearfar: nearFar,
                });
              default: {
                const pMarker = getHTMRPartnerMarker(data, data.forsakenGroupA);

                // Could not get priority
                if (pMarker === 'unknown')
                  break;
                if (data.role === 'tank')
                  return output.markerOnYouTowerEvens!({
                    num: num,
                    marker: output[marker]!(),
                    tower: pMarker === marker
                      ? output.rightTower!()
                      : output.leftTower!(),
                    nearfar: nearFar,
                  });

                if (Util.isMeleeDpsJob(data.job))
                  return output.markerOnYouTowerEvens!({
                    num: num,
                    marker: output[marker]!(),
                    tower: pMarker === marker
                      ? output.leftTower!()
                      : output.rightTower!(),
                    nearfar: nearFar,
                  });

                // Ranged DPS highest priority right
                return output.markerOnYouTowerEvens!({
                  num: num,
                  marker: output[marker]!(),
                  tower: output.rightTower!(),
                  nearfar: nearFar,
                });
              }
            }
            // Unable to determine priority
            return output.markerOnYouTowerEvens!({
              num: num,
              marker: output[marker]!(),
              tower: output.tower!(),
              nearfar: nearFar,
            });
          }

          // End Baits for AAAABBBB
          if (config === 'bowtie')
            return output.numBeNearSpreadBowtie!({
              num: num,
              near: output.beNear!(),
              spread: output.spreadBowtie!(),
            });
        }

        // Baits for ABBAABBA and AAABBBBA
        if (config === 'kroxy-rinon' || config === 'abba') {
          if (data.role === 'healer')
            return output.baitLeftConeLeftEvens!({
              num: num,
            });
          if (data.role === 'tank')
            return output.baitCloneOppositeTowers!({
              num: num,
            });
          return output.bait!({
            num: num,
          });
        }
        if (config === 'bowtie') {
          // Each person in Group B will have a stack marker
          if (data.role === 'healer' || data.role === 'tank')
            return output.spreadTowersBowtie!({
              num: num,
              tower: output.leftTower!(),
              spread: output.spreadBowtie!(),
            });
          return output.spreadTowersBowtie!({
            num: num,
            tower: output.rightTower!(),
            spread: output.spreadBowtie!(),
          });
        }

        // No strategy selected
        // Many options: Tower, Bait Cone, Share Stack?
        if (marker === 'unknown')
          return output.baitNoStrategy!({
            num: num,
          });
        return output.mechsNoStrategy!({
          num: num,
          marker: output[marker]!(),
          mechs: output.towerOrBeNear!({
            tower: output.tower!(),
            near: output.beNear!(),
          }),
        });
      },
      outputStrings: forsakenOutputStrings,
    },
    {
      id: 'DMU P2 Path of Light Tower 8 AAAABBBB Special',
      // BAD2 Future's End or BAD3 Past's End will go off same time as 4 players
      // take a 3-person stack solo
      // For some reason the phase is coded such that the 7th tower will give 4 stacks
      // under this scenario
      type: 'StartsUsing',
      netRegex: { id: ['BAD2', 'BAD3'], source: 'Kefka', capture: true },
      condition: (data) => {
        return data.role === 'tank' && data.pathOfLightCounter === 8 &&
          data.triggerSetConfig.forsaken === 'bowtie';
      },
      delaySeconds: (_data, matches) => parseFloat(matches.castTime) - 3, // 6.4s castTime, this is 4s before damage
      alarmText: (_data, _matches, output) => output.text!(),
      outputStrings: {
        text: {
          en: 'TANK LB!!',
          de: 'TANK LB!!',
          fr: 'LB TANK !!',
          ja: 'タンクLB!!',
          cn: '坦克LB!!',
          ko: '탱리밋!!',
          tc: '坦克LB!!',
        },
      },
    },
    {
      id: 'DMU P2 Last All Things Ending Followup',
      // BADC All Things Ending (Future)
      type: 'StartsUsing',
      netRegex: { id: 'BADC', source: 'Kefka', capture: false },
      condition: (data) => data.pathOfLightCounter === 9,
      suppressSeconds: 1,
      response: Responses.getBehind(),
    },
    {
      id: 'DMU P2 Light of Judgment',
      type: 'StartsUsing',
      netRegex: { id: 'BABD', source: 'Kefka', capture: false },
      response: Responses.bigAoe('alert'),
    },
    {
      id: 'DMU P2 Trine Collector',
      // Kefkabin solution: https://raidplan.io/plan/apkh6ytq72w8pt3v
      // Trines are added ~0.5s after BADF Trine ability
      // They have BNpcID 1EBFB3 and 1EBFB2.
      // Pattern 1:
      // Set 1: Northwest-ish(88.45, 90), South-ish (97.11, 115), North-ish(102.89, 85)
      // Set 2: Southeast-ish (115.55, 110)
      // Set 3: West-ish (85.57, 105), Middle (100,100)*, East-ish(114.43, 95)
      //
      // Pattern 2:
      // Set 1: Southeast-ish(111.55, 110), South-ish (97.11, 115) East-ish (114.43,95)
      // Set 2: North-ish (102.89, 85)
      // Set 3: West-ish (85.57, 105), Northwest-ish(88.45, 90), Middle (100, 100)*
      //
      // Pattern 3:
      // Set 1: South-ish (97.11, 115), Southeast-ish (111.55, 110), East-ish (114.43, 95)
      // Set 2: Northwest-ish (88.45, 90)
      // Set 3: West-ish (85.57, 105), Middle (100, 100)*, North-ish (102.89, 85)
      //
      // Pattern 4:
      // Set 1: Northwest-ish(88.45, 90), South-ish (97.11, 115), North-ish(102.89, 85)
      // Set 2: East-ish (114.43, 95)
      // Set 3: West-ish (85.57, 105), Middle (100,100)*, Southeast-ish (111.55, 110)
      //
      // There's probably more patterns
      // * Guaranteed in set 3, and its heading points West or East
      //
      // 273 ActorControlExtra lines that follow:
      // 019D|10|20 => Falling down animation?
      // 019D|40|80 => Landed animation? (~1.4s after add)
      // 019D|4|8 => Explosion animation?
      //
      // Trines starts with 3 Trines spawning, then 1, then 3 More
      // BACD/BACE Wings of Destruction halfroom cleave happens while 3rd set is landing
      // As Trines 1 detonate, the near/far tankbuster C487 Wings of Destruction begins casting
      // At the 3rd detonation, the tankbuster will snapshot
      type: 'CombatantMemory',
      netRegex: {
        change: 'Add',
        pair: [{ key: 'BNpcID', value: ['1EBFB2', '1EBFB3'] }],
        capture: true,
      },
      run: (data, matches) => {
        // Need heading of middle trine for near tank bait and/or greedy melee
        // Heading is defined by the BNpcID
        // 1EBFB3 => West
        // 1EBFB2 => East
        const x = parseFloat(matches.pairPosX ?? '0');
        const y = parseFloat(matches.pairPosY ?? '0');

        // Exception for center trine
        if (data.trineDirNums.length === 3) {
          if (x > 99 && x < 101) {
            data.middleTrineFacing = matches.pairBNpcID === '1EBFB2' ? 'east' : 'west';
            return;
          }
        }

        // Not storing the last two sets' x,y coords
        if (data.trineDirNums.length !== 3) {
          const dirNum = Directions.xyTo16DirNum(x, y, centerX, centerY);
          data.trineDirNums.push(dirNum);
        }
      },
    },
    {
      id: 'DMU P2 Trines 1 (Early)',
      type: 'CombatantMemory',
      netRegex: {
        change: 'Add',
        pair: [{ key: 'BNpcID', value: ['1EBFB2', '1EBFB3'] }],
        capture: false,
      },
      condition: (data) => data.trineDirNums.length === 3,
      durationSeconds: 12, // Detonation occurs ~12.9s
      suppressSeconds: 99999,
      infoText: (data, _matches, output) => {
        const dirNums = data.trineDirNums;
        const sorted = dirNums.sort((a, b) => a - b); // Sorts clockwise
        const trine1 = sorted[0] !== undefined
          ? Directions.outputFrom16DirNum(sorted[0])
          : 'unknown';
        const trine2 = sorted[1] !== undefined
          ? Directions.outputFrom16DirNum(sorted[1])
          : 'unknown';
        const trine3 = sorted[2] !== undefined
          ? Directions.outputFrom16DirNum(sorted[2])
          : 'unknown';

        return output.safeSpots!({
          dir1: output[trine1]!(),
          dir2: output[trine2]!(),
          dir3: output[trine3]!(),
        });
      },
      outputStrings: {
        ...Directions.outputStrings16Dir,
        safeSpots: {
          en: '${dir1}/${dir2}/${dir3} Later',
          de: '${dir1}/${dir2}/${dir3} später',
          fr: '${dir1}/${dir2}/${dir3} après',
          cn: '稍后 ${dir1}/${dir2}/${dir3}',
          ko: '${dir1}/${dir2}/${dir3} 나중에',
        },
      },
    },
    {
      id: 'DMU P2 Single Wing of Destruction',
      // BACD Wings of Destruction, Left wing highlight
      // BACE Wingso of Desctruction, Right wing highlight
      // Halfroom cleaves
      type: 'StartsUsing',
      netRegex: { id: ['BACD', 'BACE'], source: 'Kefka', capture: true },
      infoText: (_data, matches, output) => {
        if (matches.id === 'BACD')
          return output.right!();
        return output.left!();
      },
      outputStrings: {
        right: Outputs.right,
        left: Outputs.left,
      },
    },
    {
      id: 'DMU P2 Wings of Destruction',
      // In DMU, players need to move for trines at same time as the tankbuster call
      // Melee most likely won't be able to hit the boss due to trine aoes
      type: 'StartsUsing',
      netRegex: { id: 'C487', source: 'Kefka', capture: false },
      alertText: (data, _matches, output) => {
        const dirNums = data.trineDirNums;
        const sorted = dirNums.sort((a, b) => a - b); // Sorts clockwise
        const trine1 = sorted[0] !== undefined
          ? Directions.outputFrom16DirNum(sorted[0])
          : 'unknown';
        const trine2 = sorted[1] !== undefined
          ? Directions.outputFrom16DirNum(sorted[1])
          : 'unknown';
        const trine3 = sorted[2] !== undefined
          ? Directions.outputFrom16DirNum(sorted[2])
          : 'unknown';

        return output.dirWings!({
          dirs: output.safeSpots!({
            dir1: output[trine1]!(),
            dir2: output[trine2]!(),
            dir3: output[trine3]!(),
          }),
          wings: data.role !== 'tank'
            ? output.wingsParty!()
            : data.middleTrineFacing
            ? output.wingsTrine!({
              wings: output.wingsTank!(),
              trine: output[data.middleTrineFacing]!(),
            })
            : output.wingsTank!(),
        });
      },
      outputStrings: {
        ...Directions.outputStrings16Dir,
        safeSpots: {
          en: '${dir1}/${dir2}/${dir3}',
          de: '${dir1}/${dir2}/${dir3}',
          fr: '${dir1}/${dir2}/${dir3}',
          cn: '${dir1}/${dir2}/${dir3}',
          ko: '${dir1}/${dir2}/${dir3}',
        },
        wingsTrine: {
          en: '${wings} + ${trine}',
          de: '${wings} + ${trine}',
          fr: '${wings} + ${trine}',
          cn: '${wings} + ${trine}',
          ko: '${wings} + ${trine}',
        },
        dirWings: {
          en: '${dirs} + ${wings}',
          de: '${dirs} + ${wings}',
          fr: '${dirs} + ${wings}',
          cn: '${dirs} + ${wings}',
          ko: '${dirs} + ${wings}',
        },
        wingsParty: {
          en: 'Outer 2 Rings',
          de: 'Äußere 2 Ringe',
          fr: '2 anneaux extérieurs',
          cn: '外侧第2环',
          ko: '바깥쪽 2번째 원',
        },
        wingsTank: {
          en: 'Be Near/Far',
          de: 'Nah/Fern',
          fr: 'Restez proche/loin',
          cn: '靠近/远离',
          ko: '가까이/멀리 있기',
        },
        east: {
          en: 'Eastward Trine',
          de: 'Trine nach Osten',
          fr: 'Trine vers l\'Est',
          cn: '右侧异三角',
          ko: '동쪽 트라인',
        },
        west: {
          en: 'Westward Trine',
          de: 'Trine nach Westen',
          fr: 'Trine vers l\'Ouest',
          cn: '左侧异三角',
          ko: '서쪽 트라인',
        },
      },
    },
    {
      id: 'DMU P2 Aero III Assault',
      // Knockback from boss that can't be resisted
      // Applies 306 Down for the Count
      type: 'StartsUsing',
      netRegex: { id: 'C3F7', source: 'Kefka', capture: false },
      response: Responses.getUnder('alert'),
    },
    {
      id: 'DMU P3 Epic Hero/Fated Hero Collect',
      // When Chaos finishes casting C2E2 The Decisive Battle:
      //   4 nearest players to Chaos receive 1060 Epic Hero
      //   4 furthest players from Cahos receive 1062 Fated Hero
      // 1060 Epic Hero: Can only damage Chaos, preferred by Melee DPS
      // 1062 Fated Hero: Can only damage Exdeath, preferred by Ranged DPS
      // These fall off once Exdeath casts BB12 Thunder III
      // After Chaos' BB05 Big Bang, they fall off when one of the two bosses dies
      // Additionally, the bosses are 0.1% HP limited until end of Chaos' BB05 Big Bang
      //
      // This collect is here to track which boss the tank is on for boss positioning
      type: 'GainsEffect',
      netRegex: { effectId: ['1060', '1062'], capture: true },
      condition: Conditions.targetIsYou(),
      run: (data, matches) => data.heroDebuff = matches.effectId === '1060' ? 'chaos' : 'exdeath',
    },
    {
      id: 'DMU P3 Epic Hero/Fated Hero Debuffs',
      type: 'GainsEffect',
      netRegex: { effectId: ['1060', '1062'], capture: true },
      condition: Conditions.targetIsYou(),
      infoText: (_data, matches, output) => {
        return matches.effectId === '1060' ? output.epic!() : output.fated!();
      },
      outputStrings: {
        epic: {
          en: 'Attack Chaos',
          de: 'Greife Chaos an',
          fr: 'Attaquez Chaos',
          cn: '攻击卡奥斯',
          ko: '카오스 공격',
        },
        fated: {
          en: 'Attack Exdeath',
          de: 'Greife Exdeath an',
          fr: 'Attaquez Exdeath',
          cn: '攻击艾克斯迪司',
          ko: '엑스데스 공격',
        },
      },
    },
    {
      id: 'DMU P3 Bowels of Agony',
      type: 'StartsUsing',
      netRegex: { id: 'BAF2', source: 'Chaos', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'DMU P3 Entropy and Dynamic Fluid Debuff Collector',
      // Applied at BAF2 Bowels of Agony
      // 640 Entropy: On expiration player is hit with point blank AoE and fire
      // crystal targets two closest players with donut AoEs
      // 641 Dynamic Flood: On expiration creates donut AoE around the player
      // and water crystal targets two closest players with point-blank AoEs
      //
      // Entropy or Dynamic Fluid will have 19s and the other 46s duration
      // At the same time, elemental crystals spawn at intercardinals
      // Fire and Water Crystals will be opposite each other
      // Wind Crystal will be between on the opposite side
      //
      // Exdeath Tank needs to go to element that has the long timer
      // Chaos Tank needs to go between wind crystal and element with short timer
      type: 'GainsEffect',
      netRegex: { effectId: ['640', '641'], capture: true },
      run: (data, matches) => {
        const id = matches.effectId;
        if (data.isFireShort === undefined) {
          const isShort = parseFloat(matches.duration) < 20;
          data.isFireShort = (isShort && id === '640') ||
              (!isShort && id === '641')
            ? true
            : false;
        }
        if (data.me === matches.target)
          data.myElement = id === '640' ? 'fire' : 'water';

        if (id === '640')
          data.fireElementPlayers.push(matches.target);
        else
          data.waterElementPlayers.push(matches.target);
      },
    },
    {
      id: 'DMU P3 Headwind/Tailwind Debuff Collector',
      // Applied at BAF2 Bowels of Agony
      // 642 Headwind: Face away from knockback source, wind crystal targets
      // nearest player with 2-person stack
      // 643 Tailwind: Face towards knockback source, wind crystal targets
      // nearest player with 2-person stack
      // These have a 68s duration
      type: 'GainsEffect',
      netRegex: { effectId: ['642', '643'], capture: true },
      condition: Conditions.targetIsYou(),
      run: (data, matches) => data.myWind = matches.effectId === '642' ? 'head' : 'tail',
    },
    {
      id: 'DMU P3 Bowels of Agony Debuffs and Short Element',
      // Triggers on 642 Headwind or 643 Tailwind as all players get at least one of these
      type: 'GainsEffect',
      netRegex: { effectId: ['642', '643'], capture: true },
      condition: Conditions.targetIsYou(),
      delaySeconds: 0.1, // Delayed for Dynamic Fluid/Entropy debuff collect
      durationSeconds: 14.9, // Until Dynamic Fluid/Entropy trigger
      infoText: (data, matches, output) => {
        const myElement = data.myElement;
        const short = data.isFireShort
          ? output.shortFire!()
          : output.shortWater!();
        const wind = matches.effectId === '642'
          ? output.headwind!()
          : output.tailwind!();
        if (myElement !== undefined)
          return output.withElement!({
            short: short,
            element: output[myElement]!(),
            wind: wind,
          });
        return output.withoutElement!({
          short: short,
          wind: wind,
        });
      },
      outputStrings: {
        shortFire: {
          en: 'Short Fire',
          de: 'Kurzes Feuer',
          fr: 'Feu court',
          cn: '短火',
          ko: '짧은 불',
        },
        shortWater: {
          en: 'Short Water',
          de: 'Kurzes Wasser',
          fr: 'Eau courte',
          cn: '短水',
          ko: '짧은 물',
        },
        fire: {
          en: 'Fire',
          de: 'Feuer',
          fr: 'Feu',
          cn: '火',
          ko: '불',
        },
        water: {
          en: 'Water',
          de: 'Wasser',
          fr: 'Eau',
          cn: '水',
          ko: '물',
        },
        headwind: {
          en: 'Headwind on YOU',
          de: 'Chaosböen auf DIR',
          fr: 'Vent du chaos sur VOUS',
          cn: '混沌之风点名',
          ko: '혼돈의 바람 대상자',
        },
        tailwind: {
          en: 'Tailwind on YOU',
          de: 'Chaossturm auf DIR',
          fr: 'Vent contraire du chaos sur VOUS',
          cn: '混沌之逆风点名',
          ko: '혼돈의 역풍 대상자',
        },
        withElement: {
          en: '${short}: ${element} + ${wind}',
          de: '${short}: ${element} + ${wind}',
          fr: '${short} : ${element} + ${wind}',
          cn: '${short}: ${element} + ${wind}',
          ko: '${short}: ${element} + ${wind}',
        },
        withoutElement: {
          en: '${short}: ${wind}',
          de: '${short}: ${wind}',
          fr: '${short} : ${wind}',
          cn: '${short}: ${wind}',
          ko: '${short}: ${wind}',
        },
      },
    },
    {
      id: 'DMU P3 Crystal Location Collector',
      // Crystals are added at same time as BAF2 Bowels of Agony
      //
      // First set spawns at intercardinals
      // Wind will be inbetween Fire and Water
      // The following are their BNpcIDs:
      // 1EC03A => Fire (Red Triangle) Crystal
      // 1EC03B => Water (Blue Square) Crystal
      // 1EC03C => Wind (Green Diamond) Crystal
      //
      // Later the Earth Crystal will spawn in the center
      // 1EC03D => Earth (Yellow Arrowhead) Crystal
      // They are removed once players lose their respective debuffs
      type: 'CombatantMemory',
      netRegex: {
        change: 'Add',
        pair: [{ key: 'BNpcID', value: ['1EC03A', '1EC03B', '1EC03C'] }],
        capture: true,
      },
      run: (data, matches) => {
        const x = parseFloat(matches.pairPosX ?? '0');
        const y = parseFloat(matches.pairPosY ?? '0');
        const bnpcid = matches.pairBNpcID;
        const dirNum = Directions.xyTo4DirIntercardNum(x, y, centerX, centerY);

        if (bnpcid === '1EC03A')
          data.fireCrystalDirNum = dirNum;
        else if (bnpcid === '1EC03B')
          data.waterCrystalDirNum = dirNum;
        else
          data.windCrystalDirNum = dirNum;
      },
    },
    {
      id: 'DMU P3 Short Crystal and Crystal Locations',
      type: 'CombatantMemory',
      netRegex: {
        change: 'Add',
        pair: [{ key: 'BNpcID', value: '1EC03C' }],
        capture: false,
      },
      delaySeconds: 3, // To prevent overlap with debuffs and time for collect
      durationSeconds: 16, // Duration of the first debuff
      suppressSeconds: 1,
      infoText: (data, _matches, output) => {
        const config = data.triggerSetConfig.boa;
        const fireDirNum = data.fireCrystalDirNum;
        const waterDirNum = data.waterCrystalDirNum;
        const windDirNum = data.windCrystalDirNum;
        const heroDebuff = data.heroDebuff;
        const fireDir = fireDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(fireDirNum);
        const waterDir = waterDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(waterDirNum);
        const windDir = windDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(windDirNum);
        const fShort = data.isFireShort;

        const fire = output.fire!({ dir: output[fireDir]!() });
        const water = output.water!({ dir: output[waterDir]!() });
        const wind = output.wind!({ dir: output[windDir]!() });

        if (config !== 'none') {
          const myElement = data.myElement;
          // Tank will need to first position Exdeath for Thunder III AOE
          if (data.role === 'tank') {
            const exdeathName = exdeathLocaleNames[data.parserLang];
            if (config === 'sg3k') {
              if (myElement === 'fire') {
                if (fShort) {
                  if (heroDebuff === 'chaos')
                    return output.baitCrystal!({ crystal: fire, inout: output.in!() });
                  return output.moveExdeathThenMech!({
                    exdeath: exdeathName,
                    long: water,
                    mech: output.baitCrystal!({
                      crystal: fire,
                      inout: output.in!(),
                    }),
                  });
                }

                // Get player expected to be inner water bait
                const players = data.waterElementPlayers.filter(
                  (player) => data.party.isDPS(player),
                );
                const player = data.party.member(players[0]);

                if (heroDebuff === 'chaos')
                  return output.getMiddleNearPlayer!({ player: player });
                return output.moveExdeathThenMech!({
                  exdeath: exdeathName,
                  long: fire,
                  mech: output.getMiddleNearPlayer!({
                    player: player,
                  }),
                });
              }

              if (myElement === 'water') {
                if (fShort) {
                  if (heroDebuff === 'chaos')
                    return output.getHitByDonut!();
                  return output.moveExdeathThenMech!({
                    exdeath: exdeathName,
                    long: water,
                    mech: output.getHitByDonut!(),
                  });
                }

                if (heroDebuff === 'chaos')
                  return output.baitCrystal!({
                    crystal: water,
                    inout: output.in!(),
                  });
                return output.moveExdeathThenMech!({
                  exdeath: exdeathName,
                  long: fire,
                  mech: output.baitCrystal!({
                    crystal: water,
                    inout: output.in!(),
                  }),
                });
              }
            }

            // LB3 Config
            const chaosName = chaosLocaleNames[data.parserLang];
            const boss = heroDebuff === 'chaos'
              ? output.chaosDir!({ chaos: chaosName, dir: wind })
              : heroDebuff === 'exdeath'
              ? output.exdeathMiddle!({ exdeath: exdeathName })
              : undefined;
            if (boss === undefined)
              return output.beNearWind!({ dir: wind });

            return output.moveBossThenMech!({
              boss: boss,
              mech: output.beNearWind!({
                dir: wind,
              }),
            });
          }

          if (config === 'sg3k') {
            if (myElement === 'fire') {
              if (fShort)
                return output.crystalsMech!({
                  crystals: output.shortLongCrystals!({
                    short: fire,
                    long: water,
                  }),
                  mech: output.baitCrystal!({
                    crystal: fire,
                    inout: data.role === 'dps' ? output.in!() : output.out!(),
                  }),
                });

              // Get player expected to be inner water bait
              const players = data.waterElementPlayers.filter(
                (player) => data.party.isDPS(player),
              );
              const player = data.party.member(players[0]);

              return output.crystalsMech!({
                crystals: output.shortLongCrystals!({
                  short: water,
                  long: fire,
                }),
                mech: output.getMiddleNearPlayer!({
                  player: player,
                }),
              });
            }

            if (myElement === 'water') {
              if (fShort)
                return output.crystalsMech!({
                  crystals: output.shortLongCrystals!({
                    short: fire,
                    long: water,
                  }),
                  mech: output.getHitByDonut!(),
                });
              return output.crystalsMech!({
                crystals: output.shortLongCrystals!({
                  short: water,
                  long: fire,
                }),
                mech: output.baitCrystal!({
                  crystal: water,
                  inout: data.role === 'dps' ? output.in!() : output.out!(),
                }),
              });
            }
            return output.crystalsMech!({
              crystals: output.shortLongCrystals!({
                short: fShort ? fire : water,
                long: fShort ? water : fire,
              }),
              mech: output.beNearWind!({
                dir: wind,
              }),
            });
          }

          // LB3 Config
          if (data.role !== 'dps' || Util.isMeleeDpsJob(data.job)) {
            return output.crystalsMech!({
              crystals: output.shortLongCrystals!({
                short: fShort ? fire : water,
                long: fShort ? water : fire,
              }),
              mech: output.beNearWind!({
                dir: wind,
              }),
            });
          }
          // Ranged DPS Bait
          return output.crystalsMech!({
            crystals: output.shortLongCrystals!({
              short: fShort ? fire : water,
              long: fShort ? water : fire,
            }),
            mech: output.baitCrystal!({
              crystal: fShort ? fire : water,
              inout: output.out!(),
            }),
          });
        }

        return output.crystals!({
          short: fShort ? fire : water,
          long: fShort ? water : fire,
          wind: wind,
        });
      },
      outputStrings: boaOutputStrings,
    },
    {
      id: 'DMU P3 Entropy and Fire Crystal',
      // Late goes off 2s after BAFF Shockwave
      type: 'GainsEffect',
      netRegex: { effectId: '640', capture: true },
      delaySeconds: (_data, matches) => parseFloat(matches.duration) - 4, // 6s after Lat/Long when Late
      suppressSeconds: 1,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = boaOutputStrings;
        const config = data.triggerSetConfig.boa;
        const fireDirNum = data.fireCrystalDirNum;
        const waterDirNum = data.waterCrystalDirNum;
        const windDirNum = data.windCrystalDirNum;
        const fireDir = fireDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(fireDirNum);
        const waterDir = waterDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(waterDirNum);
        const windDir = windDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(windDirNum);
        const fShort = data.isFireShort;
        const myElement = data.myElement;
        const myWind = data.myWind;

        const fire = output.fire!({ dir: output[fireDir]!() });
        const water = output.water!({ dir: output[waterDir]!() });
        const wind = output.wind!({ dir: output[windDir]!() });

        const players = data.fireElementPlayers.map(
          (player) => {
            if (player === data.me)
              return output.you!();
            return data.party.member(player);
          },
        );
        const msg = players?.join(', ');
        const spread = output.fireOnPlayers!({ players: msg });

        const isRangedDPS = Util.isRangedDpsJob(data.job) || Util.isCasterDpsJob(data.job);
        let severity = 'infoText';
        if (config === 'lb3' && isRangedDPS)
          severity = 'alertText';
        else if (myElement === 'fire')
          severity = 'alertText';

        if (fShort) {
          if (config === 'lb3') {
            const isNotRanged = data.role !== 'dps' || Util.isMeleeDpsJob(data.job);
            const mech1 = isNotRanged
              ? spread
              : output.baitCrystal!({
                crystal: fire,
                inout: output.out!(),
              });
            const mech2 = isNotRanged
              ? output.donutLater!()
              : output.baitCrystal!({
                crystal: water,
                inout: output.out!(),
              });
            return { [severity]: output.mechThenMech!({ mech1: mech1, mech2: mech2 }) };
          }

          if (config === 'sg3k') {
            // Get player expected to be inner water bait
            const players = data.waterElementPlayers.filter(
              (player) => data.party.isDPS(player),
            );
            const player = data.party.member(players[0]);

            const mech1 = myElement === 'fire'
              ? output.baitCrystal!({
                crystal: fire,
                inout: data.role === 'dps' ? output.in!() : output.out!(),
              })
              : myElement === 'water'
              ? output.getHitByDonut!()
              : output.beNearWind!({ dir: wind });

            const mech2 = myElement === 'fire'
              ? output.getMiddleNearPlayer!({
                player: player,
              })
              : myElement === 'water'
              ? output.knockbackToDir!({
                facing: output[myWind ?? 'unknown']!({ name: output[fireDir]!() }),
                dir: output[waterDir]!(),
              })
              : output.stackPartner!();

            return { [severity]: output.mechThenMech!({ mech1: mech1, mech2: mech2 }) };
          }
        }
        const exdeathName = exdeathLocaleNames[data.parserLang];
        if (config === 'lb3') {
          const isNotRanged = data.role !== 'dps' || Util.isMeleeDpsJob(data.job);

          const mech1 = isNotRanged
            ? spread
            : output.baitCrystal!({
              crystal: fire,
              inout: output.out!(),
            });

          const mech2 = Util.isRangedDpsJob(data.job)
            ? output.baitJump!()
            : output.beNearExdeath!({ name: exdeathName });

          return { [severity]: output.mechThenMech!({ mech1: mech1, mech2: mech2 }) };
        }

        if (config === 'sg3k') {
          // Players will need to get to opposite side of Wind Crystal
          const exDeathDir = windDirNum === undefined
            ? 'unknown'
            : Directions.outputFromIntercardNum((windDirNum + 2) % 4);

          const mech1 = myElement === 'fire'
            ? output.baitCrystal!({
              crystal: fire,
              inout: data.role === 'dps' ? output.in!() : output.out!(),
            })
            : myElement === 'water'
            ? output.getHitByDonut!()
            : output.beNearWind!({ dir: wind });

          const mech2 = myElement === 'fire'
            ? output.beNearExdeath!({ name: exdeathName })
            : myElement === 'water'
            ? output.knockbackToDir!({
              facing: output[myWind ?? 'unknown']!({
                name: output[fireDir]!(),
              }),
              dir: output[exDeathDir]!(),
            })
            : output.stackPartner!();

          return { [severity]: output.mechThenMech!({ mech1: mech1, mech2: mech2 }) };
        }
        return {
          [severity]: output.fireOnPlayersCrystalDirNum!({
            spread: spread,
            dir: fire,
            bait: output.baitFireDonut!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Dynamic Fluid and Water Crystal',
      // Late goes off 2s after BAFF Shockwave
      type: 'GainsEffect',
      netRegex: { effectId: '641', capture: true },
      delaySeconds: (_data, matches) => parseFloat(matches.duration) - 4, // 6s after Lat/Long when Late
      suppressSeconds: 1,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = boaOutputStrings;
        const config = data.triggerSetConfig.boa;
        const fireDirNum = data.fireCrystalDirNum;
        const waterDirNum = data.waterCrystalDirNum;
        const windDirNum = data.windCrystalDirNum;
        const fireDir = fireDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(fireDirNum);
        const waterDir = waterDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(waterDirNum);
        const windDir = windDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(windDirNum);
        const fShort = data.isFireShort;
        const myElement = data.myElement;
        const myWind = data.myWind;

        const fire = output.fire!({ dir: output[fireDir]!() });
        const water = output.water!({ dir: output[waterDir]!() });
        const wind = output.wind!({ dir: output[windDir]!() });

        const isRangedDPS = Util.isRangedDpsJob(data.job) || Util.isCasterDpsJob(data.job);
        let severity = 'infoText';
        if (config === 'lb3' && isRangedDPS)
          severity = 'alertText';
        else if (myElement === 'water')
          severity = 'alertText';

        const players = data.waterElementPlayers.map(
          (player) => {
            if (player === data.me)
              return output.you!();
            return data.party.member(player);
          },
        );
        const msg = players?.join(', ');
        const donut = output.waterOnPlayers!({ players: msg });

        if (!fShort) {
          if (config === 'lb3') {
            const isNotRanged = data.role !== 'dps' || Util.isMeleeDpsJob(data.job);

            const mech1 = isNotRanged
              ? donut
              : output.baitCrystal!({
                crystal: water,
                inout: output.out!(),
              });

            const mech2 = isNotRanged
              ? output.roleStacks!()
              : output.baitCrystal!({
                crystal: fire,
                inout: output.out!(),
              });

            return { [severity]: output.mechThenMech!({ mech1: mech1, mech2: mech2 }) };
          }

          if (config === 'sg3k') {
            // Get player expected to be inner water bait
            const players = data.waterElementPlayers.filter(
              (player) => data.party.isDPS(player),
            );
            const player = data.party.member(players[0]);

            const mech1 = myElement === 'fire'
              ? output.getMiddleNearPlayer!({
                player: player,
              })
              : myElement === 'water'
              ? output.baitCrystal!({
                crystal: water,
                inout: data.role === 'dps' ? output.in!() : output.out!(),
              })
              : output.beNearWind!({ dir: wind });

            const mech2 = myElement === 'fire'
              ? output.knockbackToDir!({
                facing: output[myWind ?? 'unknown']!({ name: output[waterDir]!() }),
                dir: output[fireDir]!(),
              })
              : myElement === 'water'
              ? output.getHitByDonut!()
              : output.stackPartner!();

            return { [severity]: output.mechThenMech!({ mech1: mech1, mech2: mech2 }) };
          }
        }
        const exdeathName = exdeathLocaleNames[data.parserLang];
        if (config === 'lb3') {
          const isNotRanged = data.role !== 'dps' || Util.isMeleeDpsJob(data.job);

          const mech1 = isNotRanged
            ? donut
            : output.baitCrystal!({
              crystal: water,
              inout: output.out!(),
            });

          const mech2 = Util.isRangedDpsJob(data.job)
            ? output.baitJump!()
            : output.beNearExdeath!({ name: exdeathName });

          return { [severity]: output.mechThenMech!({ mech1: mech1, mech2: mech2 }) };
        }

        if (config === 'sg3k') {
          // Get player expected to be inner water bait
          const players = data.waterElementPlayers.filter(
            (player) => data.party.isDPS(player),
          );
          const player = data.party.member(players[0]);
          // Players will need to get to opposite side of Wind Crystal
          const exDeathDir = windDirNum === undefined
            ? 'unknown'
            : Directions.outputFromIntercardNum((windDirNum + 2) % 4);

          const mech1 = myElement === 'fire'
            ? output.getMiddleNearPlayer!({
              player: player,
            })
            : myElement === 'water'
            ? output.baitCrystal!({
              crystal: water,
              inout: data.role === 'dps' ? output.in!() : output.out!(),
            })
            : output.beNearWind!({ dir: wind });

          const mech2 = myElement === 'fire'
            ? output.beNearExdeath!({ name: exdeathName })
            : myElement === 'water'
            ? output.knockbackToDir!({
              facing: output[myWind ?? 'unknown']!({
                name: output[waterDir]!(),
              }),
              dir: output[exDeathDir]!(),
            })
            : output.stackPartner!();

          return { [severity]: output.mechThenMech!({ mech1: mech1, mech2: mech2 }) };
        }

        return {
          [severity]: output.waterOnPlayersCrystalDirNum!({
            donut: donut,
            dir: water,
            bait: output.baitWaterAoe!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Long Crystal and Wind Crystal Locations',
      // Inform that long is next, location it will Be
      // One of these spells will trigger:
      // BAF3 Stray Flames
      // BAF6 Stray Spray
      type: 'Ability',
      netRegex: { id: ['BAF3', 'BAF6'], source: 'Chaos', capture: true },
      condition: (data, matches) => {
        const fShort = data.isFireShort;
        const id = matches.id;
        // Ensure this only outputs if expected crystal went off
        return (fShort && id === 'BAF3') || (!fShort && id === 'BAF6');
      },
      durationSeconds: 27, // Duration of the first debuff
      suppressSeconds: 99999,
      infoText: (data, _matches, output) => {
        const fShort = data.isFireShort;
        const longCrystalDirNum = fShort
          ? data.waterCrystalDirNum
          : data.fireCrystalDirNum;
        const windDirNum = data.windCrystalDirNum;

        const longDir = longCrystalDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(longCrystalDirNum);
        const windDir = windDirNum === undefined
          ? 'unknown'
          : Directions.outputFromIntercardNum(windDirNum);

        return output.crystals!({
          long: fShort
            ? output.water!({ dir: output[longDir]!() })
            : output.fire!({ dir: output[longDir]!() }),
          wind: output.wind!({ dir: output[windDir]!() }),
        });
      },
      outputStrings: {
        ...Directions.outputStringsIntercardDir,
        fire: {
          en: 'Fire ${dir}',
          de: 'Feuer ${dir}',
          fr: 'Feu ${dir}',
          cn: '火 ${dir}',
          ko: '불 ${dir}',
        },
        water: {
          en: 'Water ${dir}',
          de: 'Wasser ${dir}',
          fr: 'Eau ${dir}',
          cn: '水 ${dir}',
          ko: '물 ${dir}',
        },
        wind: {
          en: 'Wind ${dir}',
          de: 'Wind ${dir}',
          fr: 'Vent ${dir}',
          cn: '风 ${dir}',
          ko: '바람 ${dir}',
        },
        crystals: {
          en: '${long} => ${wind} (later)',
          de: '${long} => ${wind} (später)',
          fr: '${long} => ${wind} (après)',
          cn: '${long} => ${wind} (稍后)',
          ko: '${long} => ${wind} (나중)',
        },
      },
    },
    {
      id: 'DMU P3 Wind Crystal Next Flag',
      // By the BAFF Shockwave, the next BAF3 Stray Flames / BAF6 Stray Spray
      // Will mean we will need to resolve the wind crystal next
      type: 'Ability',
      netRegex: { id: 'BAFF', source: 'Chaos', capture: false },
      suppressSeconds: 99999,
      run: (data) => data.windCrystalNext = true,
    },
    {
      id: 'DMU P3 Wind Crystal Location',
      // Inform that wind is next
      // One of these spells will trigger:
      // BAF3 Stray Flames
      // BAF6 Stray Spray
      // For LB3 Config, defaulting to four 2-player stacks
      // One 8-player stack is more popular and requires more mit
      type: 'Ability',
      netRegex: { id: ['BAF3', 'BAF6'], source: 'Chaos', capture: false },
      condition: (data) => data.windCrystalNext,
      suppressSeconds: 99999,
      infoText: (data, _matches, output) => {
        const windDirNum = data.windCrystalDirNum;
        const config = data.triggerSetConfig.boa;
        let windDir = 'unknown';
        if (windDirNum !== undefined) {
          if (config !== 'lb3') {
            // Players form 4 2-person stacks around wind crystal
            windDir = Directions.outputFromIntercardNum(windDirNum);
          } else if (data.role === 'healer')
            windDir = Directions.outputFromIntercardNum((windDirNum + 3) % 4); // Wrap-around
          else if ((Util.isMeleeDpsJob(data.job) || data.role === 'tank'))
            windDir = Directions.outputFromIntercardNum((windDirNum + 2) % 4); // Opposite of Wind Crystal
          else
            windDir = Directions.outputFromIntercardNum((windDirNum + 1) % 4); // Ranged DPS
        }

        return config !== 'lb3'
          ? output.wind!({ dir: output[windDir]!() })
          : output.knockbackToDir!({ dir: output[windDir]!() });
      },
      outputStrings: {
        ...Directions.outputStringsIntercardDir,
        wind: {
          en: 'Knockback to Wind ${dir} (later)',
          de: 'Rückstoß zu Wind ${dir} (später)',
          fr: 'Poussée vers Vent ${dir} (après)',
          cn: '向 ${dir} 风击退(稍后)',
          ko: '바람 ${dir}으로 넉백 (나중)',
        },
        knockbackToDir: {
          en: 'Knockback to ${dir} (later)',
          de: 'Rückstoß nach ${dir} (später)',
          fr: 'Poussée vers ${dir} (après)',
          cn: '向 ${dir} 击退(稍后)',
          ko: '${dir}으로 넉백 (나중)',
        },
      },
    },
    {
      id: 'DMU P3 Headwind/Tailwind Cleanup',
      // If players resolve winds prior to Exdeath's Vacuum Wave
      // Long debuffs could get knocked back into the other crystal
      // Short Debuffs could run to other crystal's donut if fire or stack/bait if water
      // The remaining 4 players will have to resolve during knockback
      // Note that each time these are lost, the wind crystal triggers nearest player with 2-person stack
      type: 'LosesEffect',
      netRegex: { effectId: ['642', '643'], capture: true },
      condition: Conditions.targetIsYou(),
      run: (data) => delete data.myWind,
    },
    {
      id: 'DMU P3 Thunder III AOE',
      type: 'StartsUsing',
      netRegex: { id: 'BB12', source: 'Exdeath', capture: true },
      durationSeconds: (_data, matches) => parseFloat(matches.castTime), // 7s castTime
      infoText: (_data, matches, output) => {
        const boss = matches.source;
        return output.awayFromBoss!({ boss: boss });
      },
      outputStrings: {
        awayFromBoss: {
          en: 'Away from ${boss}',
          de: 'Weg von ${boss}',
          fr: 'Éloignez-vous de ${boss}',
          cn: '远离 ${boss}',
          ko: '${boss}에게서 멀리',
        },
      },
    },
    {
      id: 'DMU P3 Thunder III Tankbuster',
      // Tankbuster that targets nearest player and then nearest again after 3s
      type: 'StartsUsing',
      netRegex: { id: 'BB09', source: 'Exdeath', capture: true },
      response: (data, matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = {
          avoid: {
            en: '${boss}: ${cleaves}',
            de: '${boss}: ${cleaves}',
            fr: '${boss} : ${cleaves}',
            cn: '${boss}: ${cleaves}',
            ko: '${boss}: ${cleaves}',
          },
          tankCleaveNearThenSwap: {
            en: 'Near ${boss}: ${cleave} => ${swap}',
            de: 'Nahe ${boss}: ${cleave} => ${swap}',
            fr: 'Près de ${boss} : ${cleave} => ${swap}',
            cn: '靠近 ${boss}: ${cleave} => ${swap}}',
            ko: '${boss} 근처: ${cleave} => ${swap}',
          },
          tankCleave: Outputs.tankCleave,
          avoidTankCleaves: Outputs.avoidTankCleaves,
          tankSwap: Outputs.tankSwap,
        };

        const severity = data.role === 'tank' || data.role === 'healer'
          ? 'alertText'
          : 'infoText';
        const boss = matches.source;

        if (data.role === 'tank')
          return {
            [severity]: output.tankCleaveNearThenSwap!({
              boss: boss,
              cleave: output.tankCleave!(),
              swap: output.tankSwap!(),
            }),
          };

        return {
          [severity]: output.avoid!({
            boss: boss,
            cleaves: output.avoidTankCleaves!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Thunder III Tank Swap',
      type: 'Ability',
      netRegex: { id: 'BB09', source: 'Exdeath', capture: true },
      condition: (data) => data.role === 'tank',
      suppressSeconds: 4,
      alertText: (data, matches, output) => {
        const boss = matches.source;
        if (matches.target === data.me)
          return output.awayFromBoss!({ boss: boss });
        return output.beNearBoss!({ boss: boss });
      },
      outputStrings: {
        beNearBoss: {
          en: 'Be Near ${boss} (swap)',
          de: 'Nahe bei ${boss} (Tausch)',
          fr: 'Restez proche de ${boss} (swap)',
          cn: '靠近 ${boss} (交换)',
          ko: '${boss} 근처로 (교대)',
        },
        awayFromBoss: {
          en: 'Away from ${boss} (swap)',
          de: 'Weg von ${boss} (Tausch)',
          fr: 'Éloignez-vous de ${boss} (swap)',
          cn: '远离 ${boss} (交换)',
          ko: '${boss}에게서 멀리 (교대)',
        },
      },
    },
    {
      id: 'DMU P3 Longitudinal Implosion',
      type: 'StartsUsing',
      netRegex: { id: 'BAFD', source: 'Chaos', capture: false },
      infoText: (_data, _matches, output) => output.sides!(),
      outputStrings: {
        sides: Outputs.sidesThenFrontBack,
      },
    },
    {
      id: 'DMU P3 Latitudinal Implosion',
      type: 'StartsUsing',
      netRegex: { id: 'BAFE', source: 'Chaos', capture: false },
      infoText: (_data, _matches, output) => output.frontBack!(),
      outputStrings: {
        frontBack: Outputs.frontBackThenSides,
      },
    },
    {
      id: 'DMU P3 Ultima Blaster Collect',
      // Starts from random cardinal/intercardinal then rotates either CW or CCW
      // These are raidwide AOEs, but also include telegraphed lines and explosions
      // Ability lines can have erroneous values, AbilityExtra has correct heading
      // Entity that does these has BNpcID 4BFB, added shortly before
      // 271 ActorSetPos and 261 CombatantMemory Change lines are updated just prior to the ability
      type: 'AbilityExtra',
      netRegex: { id: 'BAE3', capture: true },
      condition: (data) => data.blasterRotation === undefined,
      suppressSeconds: 1,
      run: (data, matches) => {
        const hdg2 = parseFloat(matches.heading);
        // Get rotation of first and second Kefka blasters
        const hdg1 = data.firstBlasterHdg;
        if (hdg1 === undefined) {
          data.firstBlasterHdg = hdg2;
          data.firstBlasterDirNum = Directions.hdgTo8DirNum(hdg2);
          // Return to get the next blaster
          return;
        }

        // Get rotation where > 0 is counterclockwise and < 0 is clockwise
        data.blasterRotation = Math.atan2(Math.sin(hdg2 - hdg1), Math.cos(hdg2 - hdg1));
      },
    },
    {
      id: 'DMU P3 Ultima Blaster Rotation',
      type: 'AbilityExtra',
      netRegex: { id: 'BAE3', capture: false },
      condition: (data) => data.blasterRotation !== undefined,
      durationSeconds: 10,
      suppressSeconds: 99999,
      infoText: (data, _matches, output) => {
        const rotation = data.blasterRotation;
        const dirNum = data.firstBlasterDirNum;
        if (rotation === undefined || dirNum === undefined)
          return;

        // Will need 16Dir for positions later
        const dir = Directions.outputFrom8DirNum(dirNum);

        if (rotation > 0)
          return output.clockwise!({ card: output[dir]!() });
        if (rotation < 0)
          return output.counterclockwise!({ card: output[dir]!() });
      },
      outputStrings: {
        ...Directions.outputStrings8Dir,
        clockwise: {
          en: '<== ${card} Clockwise (Later)',
          de: '<== ${card} im Uhrzeigersinn (später)',
          fr: '<== ${card} sens horaire (après)',
          cn: '<== ${card} 顺时针 (稍后)',
          ko: '<== ${card} 시계 방향 (나중)',
        },
        counterclockwise: {
          en: '${card} Counterclockwise (Later) ==>',
          de: '${card} gegen den Uhrzeigersinn (später) ==>',
          fr: '${card} sens antihoraire (après) ==>',
          cn: '${card} 逆时针 (稍后) ==>',
          ko: '${card} 반시계 방향 (나중) ==>',
        },
      },
    },
    {
      id: 'DMU P3 Umbra Smash',
      // At start of cast the target of BB00 Umbra Smash has been locked
      // Instead of a timeline trigger, ues one of these abilities to trigger:
      // BAFD Longitudinal Implosion
      // BAFE  Latitudinal Implosion
      type: 'Ability',
      netRegex: { id: ['BAFD', 'BAFE'], source: 'Chaos', capture: false },
      delaySeconds: 10,
      suppressSeconds: 99999,
      infoText: (_data, _matches, output) => output.baitJump!(),
      outputStrings: {
        baitJump: {
          en: 'Bait Jump?',
          de: 'Sprung ködern?',
          fr: 'Attirez le saut ?',
          ja: 'ジャンプ誘導?',
          cn: '引导跳跃?',
          ko: '점프 유도?',
          tc: '引導跳躍?',
        },
      },
    },
    {
      id: 'DMU P3 Vacuum Wave',
      // If players have not yet resolved their headwinds, then they will need
      // to do so:
      // Headwind look at Exdeath
      // Tailwind look away from Exdeath
      //
      // Party can Tank LB3 to survive stacking the winds
      //
      // castTime is 7.7s, but the kockback occurs slightly after
      // Debuffs come off about 0.8s later
      type: 'StartsUsing',
      netRegex: { id: 'BB13', source: 'Exdeath', capture: true },
      durationSeconds: (_data, matches) => parseFloat(matches.castTime) + 0.8,
      alertText: (data, matches, output) => {
        const windDirNum = data.windCrystalDirNum;
        const windDir = windDirNum === undefined
          ? 'unknown'
          : data.triggerSetConfig.boa !== 'lb3'
          ? Directions.outputFromIntercardNum(windDirNum)
          : data.role === 'healer'
          ? Directions.outputFromIntercardNum((windDirNum + 3) % 4) // Wrap-around
          : Util.isMeleeDpsJob(data.job) || data.role === 'tank'
          ? Directions.outputFromIntercardNum((windDirNum + 2) % 4) // Opposite of Wind Crystal
          : Directions.outputFromIntercardNum((windDirNum + 1) % 4); // Ranged DPS
        const exdeath = matches.source;

        if (data.myWind === undefined) {
          const knockback = output.knockbackFromExdeath!({ name: exdeath });
          if (windDir === undefined)
            return output.knockbackToCrystal!({
              knockback: knockback,
            });
          return output.knockbackToDir!({
            knockback: knockback,
            dir: output[windDir]!(),
          });
        }

        const knockbackFacing = output.knockbackFromFacingExdeath!({
          facing: output[data.myWind]!({ name: exdeath }),
        });

        if (windDir === undefined)
          return output.knockbackToCrystal!({
            knockback: knockbackFacing,
          });
        return output.knockbackToDir!({
          knockback: knockbackFacing,
          dir: output[windDir]!(),
        });
      },
      outputStrings: {
        ...Directions.outputStringsIntercardDir,
        tail: {
          en: 'Face ${name}',
          de: '${name} anschauen',
          fr: 'Faites face à ${name}',
          cn: '面向 ${name}',
          ko: '${name} 바라보기',
        },
        head: Outputs.lookAwayFromTarget,
        knockbackFromExdeath: {
          en: 'Knockback from ${name}',
          de: 'Rückstoß von ${name}',
          fr: 'Poussée depuis ${name}',
          cn: '被${name}击退',
          ko: '${name}에서 넉백',
        },
        knockbackFromFacingExdeath: {
          en: 'Knockback from + ${facing}',
          de: 'Rückstoß von + ${facing}',
          fr: 'Poussée depuis + ${facing}',
          cn: '击退+${facing}',
          ko: '넉백 + ${facing}',
        },
        knockbackToDir: {
          en: '${knockback} to ${dir}',
          de: '${knockback} nach ${dir}',
          fr: '${knockback} vers ${dir}',
          cn: '${knockback} 到 ${dir}',
          ko: '${knockback}, ${dir}으로',
        },
        knockbackToCrystal: {
          en: '${knockback} to Crystal',
          de: '${knockback} zum Kristall',
          fr: '${knockback} vers le cristal',
          cn: '${knockback} 到水晶',
          ko: '${knockback}, 수정으로',
        },
      },
    },
    {
      id: 'DMU P3 Vacuum Wave Tank LB3',
      type: 'StartsUsing',
      netRegex: { id: 'BB13', source: 'Exdeath', capture: true },
      condition: (data) => {
        return data.role === 'tank' &&
          data.triggerSetConfig.boa === 'lb3';
      },
      delaySeconds: (_data, matches) => parseFloat(matches.castTime) - 2, // 8s castTime, damage expected 3.9s after cast
      alarmText: (_data, _matches, output) => output.text!(),
      outputStrings: {
        text: {
          en: 'TANK LB!!',
          de: 'TANK LB!!',
          fr: 'LB TANK !!',
          ja: 'タンクLB!!',
          cn: '坦克LB!!',
          ko: '탱리밋!!',
          tc: '坦克LB!!',
        },
      },
    },
    {
      id: 'DMU P1 Ultima Blaster Location',
      // Nearest inter-inter cardinal opposite that of first blaster
      // Could also account for player missing a marker as these are added sequentially
      type: 'HeadMarker',
      netRegex: {
        id: [
          headMarkerData['limitCutBlue1'],
          headMarkerData['limitCutRed2'],
          headMarkerData['limitCutBlue3'],
          headMarkerData['limitCutRed4'],
          headMarkerData['limitCutBlue5'],
          headMarkerData['limitCutRed6'],
          headMarkerData['limitCutBlue7'],
          headMarkerData['limitCutRed8'],
        ],
        capture: true,
      },
      condition: Conditions.targetIsYou(),
      durationSeconds: 12,
      infoText: (data, matches, output) => {
        const blasterNumberMap: { [id: string]: number } = {
          '0150': 1,
          '0151': 2,
          '0152': 3,
          '0153': 4,
          '01B5': 5,
          '01B6': 6,
          '01B7': 7,
          '01B8': 8,
        };
        const blasterDirNum = data.firstBlasterDirNum;
        const rotation = data.blasterRotation;
        const id = matches.id;
        const myNum = blasterNumberMap[id];
        if (myNum === undefined)
          return;

        if (blasterDirNum === undefined || rotation === undefined || rotation === 0)
          return output.num!({ num: myNum });

        // Subtract 1 from ourself as 1 is 0th position
        const adjNum = (myNum - 1) * 2; // Convert our number to 16Dir format
        const adjBlaster = blasterDirNum * 2; // Convert blasterDirNum to 16Dir format

        // Boss is at an intercard, so +1 or -1 to get inter-inter safe spot
        const adjustedDirNum = rotation > 0
          ? (adjNum + adjBlaster + 1) % 16 // Clockwise
          : ((adjBlaster - 1 - adjNum) + 16) % 16; // Counterclock

        // Find inter-inter cardinal
        const safeDir = Directions.outputFrom16DirNum(adjustedDirNum);
        return output.text!({
          num: output.num!({ num: myNum }),
          dir: output[safeDir]!(),
        });
      },
      outputStrings: {
        ...Directions.outputStrings16Dir,
        num: {
          en: '#${num}',
          de: '#${num}',
          fr: '#${num}',
          ja: '${num}番',
          cn: '#${num}',
          ko: '${num}번째',
          tc: '#${num}',
        },
        text: {
          en: '${num}: ${dir}',
          de: '${num}: ${dir}',
          fr: '${num} : ${dir}',
          cn: '${num}: ${dir}',
          ko: '${num}: ${dir}',
        },
      },
    },
    {
      id: 'DMU P3 Max Collect ID',
      // Need the Boss' ID to know which 273 lines to be looking at for later
      type: 'StartsUsing',
      netRegex: { id: 'BAE5', source: 'Kefka', capture: true },
      run: (data, matches) => data.kefkaId = matches.sourceId,
    },
    {
      id: 'DMU P3 In Line Debuff Collector',
      // BBC First in Line
      // BBD Second in line
      // BBE Third in Line
      type: 'GainsEffect',
      netRegex: { effectId: ['BBC', 'BBD', 'BBE'] },
      run: (data, matches) => {
        const effectToNum: { [effectId: string]: number } = {
          BBC: 1,
          BBD: 2,
          BBE: 3,
        } as const;
        const num = effectToNum[matches.effectId];
        if (num === undefined)
          return;
        data.inLine[matches.target] = num;
      },
    },
    {
      id: 'DMU P3 Accretion Collector',
      // Will be applied to 1 DPS and 1 Healer
      // One will have First in Line, the other will have Second in Line
      type: 'GainsEffect',
      netRegex: { effectId: '644', capture: true },
      delaySeconds: (data) => {
        if (data.triggerSetConfig.accretion === 'line')
          return 0.1; // Delay for In Line debuffs
        return 0;
      },
      run: (data, matches) => {
        const target = matches.target;
        const first = data.triggerSetConfig.accretion === 'line'
          ? data.inLine[target] === 1
          : data.party.isHealer(target);
        if (first)
          data.firstAccretion = target;
        else
          data.secondAccretion = target;

        // Store for Black Hole Order
        if (data.me === target)
          data.hadAccretion = true;
      },
    },
    {
      id: 'DMU P3 In Line Debuff + Accretion 1',
      type: 'GainsEffect',
      netRegex: { effectId: ['BBC', 'BBD', 'BBE'], capture: false },
      delaySeconds: 0.2, // Delay for in Line Collect and Accretion Collect
      durationSeconds: 5,
      suppressSeconds: 1,
      infoText: (data, _matches, output) => {
        const myNum = data.inLine[data.me];
        if (myNum === undefined)
          return;

        // Let healers know Accretion order
        // String may be too long to provide list of partners
        if (data.role === 'healer') {
          const first = data.firstAccretion;
          const second = data.secondAccretion;
          const player1 = first === data.me
            ? output.you!()
            : data.party.member(first);
          const player2 = second === data.me
            ? output.you!()
            : data.party.member(second);

          return output.accretionHealer!({
            num: myNum,
            player1: player1,
            player2: player2,
          });
        }

        // Rest of players will get partners
        const partners = [];
        for (const [name, num] of Object.entries(data.inLine))
          if (num === myNum && name !== data.me)
            partners.push(data.party.member(name));
        const msg = partners?.join(', ');

        return output.text!({ num: myNum, players: msg });
      },
      outputStrings: {
        you: {
          en: 'YOU',
          de: 'DIR',
          fr: 'VOUS',
          cn: '你',
          ko: '나',
        },
        text: {
          en: '${num} (with ${players})',
          de: '${num} (mit ${players})',
          fr: '${num} (avec ${players})',
          ja: '${num} (${players})',
          cn: '${num} (与${players})',
          ko: '${num} (+ ${players})',
          tc: '${num} (與${players})',
        },
        accretionHealer: {
          en: '${num}: Accretion on ${player1} => ${player2}',
          de: '${num}: Chaossumpf auf ${player1} => ${player2}',
          fr: '${num} : Bourbier du chaos sur ${player1} => ${player2}',
          cn: '${num}: 泥土点 ${player1} => ${player2}',
          ko: '${num}: 혼돈의 진흙 ${player1} => ${player2}',
        },
      },
    },
    {
      id: 'DMU P3 Accretion Cleanup',
      type: 'LosesEffect',
      netRegex: { effectId: '644', capture: true },
      run: (data, matches) => {
        const target = matches.target;
        if (target === data.firstAccretion)
          delete data.firstAccretion;
        // There is no one else it could be but second
        else
          delete data.secondAccretion;
      },
    },
    {
      id: 'DMU P3 Accretion 2',
      // Cleansing 644 Accretion or 154E Primordial Crust triggers BAFA Earthquake
      // on all but the player that had Accretion
      // BAFA Earthquake targets receive D2C Earth Resistance Down II (1.96s)
      // Utilizing D2C Earth Resistance Down II to call for healing next player
      // NOTE: This will still trigger if 154E Primordial Crust is cleansed early
      type: 'GainsEffect',
      netRegex: { effectId: 'D2C', capture: true },
      condition: (data) => {
        return data.firstAccretion !== undefined || data.secondAccretion !== undefined;
      },
      delaySeconds: (_data, matches) => parseFloat(matches.duration),
      suppressSeconds: 1,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = {
          healPlayerFull: {
            en: 'Heal ${player} to full',
            de: 'Heile ${player} voll',
            fr: 'Soin complet sur ${player}',
            ja: '${player} を全回復して',
            cn: '奶满${player}',
            ko: '완전 회복: ${player}',
            tc: '奶滿${player}',
          },
        };
        const first = data.firstAccretion;
        const second = data.secondAccretion;
        const player = first !== undefined
          ? first
          : second !== undefined
          ? second
          : undefined;

        // This happens if players get cleansed within the delaySeconds, likely causing a wipe
        if (player === undefined)
          return;

        const severity = data.role === 'healer' ? 'alertText' : 'infoText';

        return {
          [severity]: output.healPlayerFull!({
            player: data.party.member(player),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Boss Teleport Collect',
      // About 0.4s prior to a 273 line, the boss teleports and this data is available from 271/261 lines
      // 2.2s~2.5s later boss starts casting Slap Happy/Look upon Me and Despair
      // For BAE6/BAE7 Slap Happy
      // Boss' position data is (100, 100)
      // 4 Invisible entities via 03 AddCombatant log lines correlate to the slap AoEs
      // spawn at time of StartsUsing. These are also ordered in the order they occur.
      //
      // For BAEC/BAED Look upon Me and Despair, boss also teleports
      // This could be necessary to call which black holes to grab later
      type: 'ActorControlExtra',
      netRegex: { category: '0197', param1: '1E44', capture: true },
      condition: (data, matches) => matches.id === data.kefkaId,
      delaySeconds: 0.1,
      run: (data) => {
        // Get Boss, he has Unknown_9E8 buff and same one that casts Max
        const bossId = data.kefkaId ?? 0;

        const actor = data.actorPositions[bossId];
        if (actor === undefined)
          return;

        data.kefkaTeleportDirNum = (Directions.hdgTo8DirNum(actor.heading) + 4) % 8;
      },
    },
    {
      id: 'DMU P3 Boss Teleport Location',
      // About 0.4s prior to a 273 line, the boss teleports and this data is available from 271/261 lines
      // 2.2s later boss starts casting Slap Happy/Look upon Me and Despair
      type: 'ActorControlExtra',
      netRegex: { category: '0197', param1: '1E44', capture: true },
      condition: (data, matches) => matches.id === data.kefkaId && data.nothingnessTracker !== 9,
      delaySeconds: 0.1,
      infoText: (data, _matches, output) => {
        // Get Boss, he has Unknown_9E8 buff and same one that casts Max
        const bossId = data.kefkaId ?? 0;

        const actor = data.actorPositions[bossId];
        if (actor === undefined)
          return;
        const dirNum = (Directions.hdgTo8DirNum(actor.heading) + 4) % 8;
        const dir = Directions.outputFrom8DirNum(dirNum);

        return output.text!({ dir: output[dir]!() });
      },
      outputStrings: {
        ...Directions.outputStrings8Dir,
        text: {
          en: '${dir} Kefka',
          de: '${dir} Kefka',
          fr: '${dir} Kefka',
          cn: '${dir} 凯夫卡',
          ko: '${dir} 케프카',
        },
      },
    },
    {
      id: 'DMU P3 Slap Happy',
      // BAE6 Slap Happy: Boss slaps his right 3 times (party cleave) + left once
      // BAE7 Slap Happy: Boss slaps his left 3 times (role cleaves) + right once
      // Boss can be in different cardinal/intercardinals
      type: 'StartsUsing',
      netRegex: { id: ['BAE6', 'BAE7'], source: 'Kefka', capture: true },
      alertText: (_data, matches, output) => {
        const isRightSlap = matches.id === 'BAE6';

        return output.slapDirMechThenOut!({
          dir: isRightSlap ? output.right!() : output.left!(),
          mech: isRightSlap
            ? output.partyStack!()
            : output.roleStacks!(),
          out: output.outOfMiddle!(),
        });
      },
      outputStrings: {
        left: Outputs.left,
        right: Outputs.right,
        outOfMiddle: {
          en: 'Out Of Middle',
          de: 'Raus aus der Mitte',
          fr: 'Sortez du milieu',
          ja: '横へ',
          cn: '远离中间',
          ko: '가운데 피하기',
          tc: '遠離中間',
        },
        partyStack: {
          en: 'Party Stack',
          de: 'In der Gruppe sammeln',
          fr: 'Package en groupe',
          ja: 'あたまわり',
          cn: '人群分摊',
          ko: '본대 쉐어',
          tc: '分攤',
        },
        roleStacks: {
          en: 'Role Stacks',
          de: 'Rollengruppe sammeln',
          fr: 'Package par rôle',
          cn: '职能分摊',
          ko: '역할별 쉐어',
          tc: '職能分攤',
        },
        slapDirMechThenOut: {
          en: '${dir} => ${mech} + ${out}',
          de: '${dir} => ${mech} + ${out}',
          fr: '${dir} => ${mech} + ${out}',
          cn: '${dir} => ${mech} + ${out}',
          ko: '${dir} => ${mech} + ${out}',
        },
      },
    },
    {
      id: 'DMU P3 Black Hole Tracker',
      // 11 are added with 0.2s of BAFB Black Hole Ability
      // Both 261 CombatantMemory Add and 03 AddCombatant are available
      // There are also 272 NPCSpawnExtra lines
      // These have BNpcID 4C38
      // They should only spawn at cardinals
      // Interestingly, they have differing headings as well
      // Spawn Location Example:
      //             (100, 83)
      //    (94.83, 87.53)
      //     (93.64, 93.64) (106.36, 93.64)
      //                        (112.47, 94.83)
      //     (93.64, 106.36)(106.36, 106.36)
      // (87.53, 105.17)
      //                            (117, 100)
      //                (105.17, 112.47)
      //             (100, 117)
      type: 'AddedCombatant',
      netRegex: { name: 'Black Hole', capture: true },
      run: (data, matches) => {
        const x = parseFloat(matches.x);
        const y = parseFloat(matches.y);
        const dirNum = Directions.xyTo4DirNum(x, y, centerX, centerY);

        // Storing as dirNum to be sorted later once we have tethers
        data.blackHoleIdDirNums[matches.id] = dirNum;
      },
    },
    {
      id: 'DMU P3 Nothingness Counter',
      // There are 10 sets of Nothingness from Black Holes to soak
      // They always spawn on a cardinal
      // The Nothingness beams should be baited cw or ccw for melee uptime
      // Getting hit by Nothingness gives 154C Unbecoming
      // If hit by Nothingness with 154C Unbecoming, it becomes 154D Meanest Existence
      // If hit by Nothingness with 154D Meanest Existence, lethal damage is taken which
      // expires 154E Primordial Crust causing an BAFA Earthquake AOE
      //
      // Accretions Resolve => Slap Happy
      // Black Hole Set 1 spawns 1 Black Hole
      // 1 => 1 Nothingness (Taken by a 1)
      // Black Holes Set 2 spawns 2 Black Holes
      // 2 => 2 Nothingness (Taken by two 1s)
      // TBs => Damning Edict => Slap Happy
      // Black Hole Set 3 spawns 3 Black Holes
      // 3 => 3 Nothingness (Taken by two 1s and Accretion 1), 1 player swaps tether
      // 4 => 3 Nothingness (Taken by one 1, Accretion 1, and one 2), 1 player swaps tether
      // 5 => 3 Nothingness (Taken by two 2s and Accretion 1)
      // Damning Edict => Look upon Me and Despair => TBs
      // Black Hole Set 3 spawns 3 Black Holes
      // 6 => 3 Black Holes (Taken by two 2s and Accretion 2), 1 player swaps tether
      // 7 => 3 Black Holes (Taken by one 3, one 2, and Accretion 2), 1 player swaps tether
      // 8 => 3 Black Holes (Taken by two 3s, and Accretion 2)
      // Lat/Long (White Hole cast here too) => Slap Happy  => Look upon Me and Despair
      // Black Hole Set 5 spawns 2 Black Holes
      // 9 => 2 Black Holes (Taken by two 3s)
      // Black Hole Set 6 spawns 1 Black Hole
      // 10 => 1 Black Hole (Taken by last 3)
      // However, there are will be 10 BAFC Nothingness casts
      // Using BAFC Nothingness to track which set we are on
      type: 'Ability',
      netRegex: { id: 'BAFC', source: 'Black Hole', capture: false },
      suppressSeconds: 1,
      run: (data) => {
        data.nothingnessTracker = data.nothingnessTracker + 1;

        // Reset the tether dirs for next round of black hole adds
        if (
          data.nothingnessTracker === 2 || data.nothingnessTracker === 3 ||
          data.nothingnessTracker === 6 || data.nothingnessTracker === 9 ||
          data.nothingnessTracker === 10
        ) {
          delete data.blackHoleTetherDisable; // For SpawnNpcExtra triggers with >1 black hole
          data.blackHoleTetherDirNums = [];
        }
      },
    },
    {
      id: 'DMU P3 Black Hole Tether Collect (NetworkTether)',
      type: 'Tether',
      netRegex: { id: headMarkerData['blackHoleTether'], capture: true },
      condition: (data) => {
        // No need to collect the single tether sets
        return data.nothingnessTracker !== 1 && data.nothingnessTracker !== 10;
      },
      run: (data, matches) => {
        const dirNum = data.blackHoleIdDirNums[matches.sourceId];
        if (dirNum === undefined)
          return;

        // Ignore the tether if it is already stored
        // This allows for collection of tethers if instantaneous swap
        if (!data.blackHoleTetherDirNums.includes(dirNum))
          data.blackHoleTetherDirNums.push(dirNum);
      },
    },
    {
      id: 'DMU P3 Black Hole Tether Collect (SpawnNpcExtra)',
      // 272 SpawnNpcExtra line tether has the tether first
      type: 'SpawnNpcExtra',
      netRegex: { tetherId: headMarkerData['blackHoleTether'], capture: true },
      delaySeconds: 0.1, // Delay for AddCombatant
      run: (data, matches) => {
        const dirNum = data.blackHoleIdDirNums[matches.id];
        if (dirNum === undefined)
          return;

        // Ignore the tether if it is already stored
        // This allows for collection of tethers if instantaneous swap
        if (!data.blackHoleTetherDirNums.includes(dirNum))
          data.blackHoleTetherDirNums.push(dirNum);
      },
    },
    {
      id: 'DMU P3 Black Hole 1, Nothingness 1',
      // One Black Hole spawns, causes a single Nothingness
      type: 'SpawnNpcExtra',
      netRegex: { tetherId: headMarkerData['blackHoleTether'], capture: true },
      condition: (data) => data.nothingnessTracker === 1,
      delaySeconds: 0.1, // Delay for AddedCombatant
      suppressSeconds: 99999,
      response: (data, matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const num = output.num!({ num: data.nothingnessTracker });
        const kefkaDir = data.kefkaTeleportDirNum;
        const dirNum = data.blackHoleIdDirNums[matches.id];
        const dir = dirNum === undefined
          ? 'unknown'
          : Directions.outputFromCardinalNum(dirNum);

        if (config !== 'none') {
          const role = config === 'sda' || config === 'modified'
            ? data.role !== 'dps'
            : data.role === 'dps';
          const relDir = relConfig === 'true' ? dir : 'clockwiseOne';
          if (data.inLine[data.me] === 1 && !data.hadAccretion && role)
            return {
              alertText: output.getDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };

          // Provide heads up to next player
          // Could tell to 1st tether but it may add confusion
          if (data.inLine[data.me] === 1 && !data.hadAccretion && !role) {
            // Next set will start accross from dir
            const dirNum1 = dirNum === undefined
              ? undefined
              : (dirNum + 2) % 4;
            // Second one is next clockwise
            const dirNum2 = dirNum === undefined
              ? undefined
              : (dirNum + 3) % 4;

            // If can't get dirNum, default to relative
            if (dirNum1 === undefined || dirNum2 === undefined) {
              if (config === 'modified')
                return {
                  infoText: output.middleThenGetBothTethers!({ num: num }),
                };
              const dir = data.role === 'dps'
                ? 'clockwiseOne'
                : 'clockwiseTwo';
              return {
                infoText: output.middleThenGetDirTether!({
                  num: num,
                  dir: output[dir]!(),
                }),
              };
            }
            const dirNums = [dirNum1, dirNum2];

            // Convert Kefka dir to 4Dir
            const startDir = kefkaDir !== undefined
              ? Math.round(kefkaDir / 2) % 4
              : -1;
            const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
            const dir1 = sorted[0] !== undefined
              ? Directions.outputFromCardinalNum(sorted[0])
              : 'unknown';
            const dir2 = sorted[1] !== undefined
              ? Directions.outputFromCardinalNum(sorted[1])
              : 'unknown';

            if (config === 'modified') {
              return {
                infoText: relConfig === 'true'
                  ? output.middleThenGetDirTethers!({
                    num: num,
                    dir1: output[dir1]!(),
                    dir2: output[dir2]!(),
                  })
                  : output.middleThenGetBothTethers!({ num: num }),
              };
            }

            const dir = data.role === 'dps' ? dir1 : dir2;
            const relDir = relConfig === 'true'
              ? dir
              : data.role === 'dps'
              ? 'clockwiseOne'
              : 'clockwiseTwo';

            // DPS #1 (DSA), Support #1 (SDA)
            return {
              infoText: output.middleThenGetDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
          }
        }
        return {
          infoText: output.oneBlackHole!({
            num: num,
            dir: output[dir]!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Black Hole 2, Nothingness 2',
      // Two Black Holes spawn, each cause a single Nothingness
      // Black Hole actors are reused from previous Nothingness tethers
      type: 'Tether',
      netRegex: { id: headMarkerData['blackHoleTether'], capture: false },
      condition: (data) => {
        return data.nothingnessTracker === 2 && data.blackHoleTetherDirNums.length === 2;
      },
      suppressSeconds: 99999,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const num = output.num!({ num: data.nothingnessTracker });
        const kefkaDir = data.kefkaTeleportDirNum;
        const dirNums = data.blackHoleTetherDirNums;

        // Convert Kefka dir to 4Dir
        const startDir = kefkaDir !== undefined
          ? Math.round(kefkaDir / 2) % 4
          : -1;
        const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
        const dir1 = sorted[0] !== undefined
          ? Directions.outputFromCardinalNum(sorted[0])
          : 'unknown';
        const dir2 = sorted[1] !== undefined
          ? Directions.outputFromCardinalNum(sorted[1])
          : 'unknown';

        if (config === 'dsa' || config === 'sda') {
          const role = config === 'dsa' ? data.role === 'dps' : data.role !== 'dps';
          const dir = data.role === 'dps' ? dir1 : dir2;
          const relDir = relConfig === 'true'
            ? dir
            : data.role === 'dps'
            ? 'clockwiseOne'
            : 'clockwiseTwo';
          if (data.inLine[data.me] === 1 && !data.hadAccretion) {
            if (role)
              return {
                alertText: output.getDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            // DPS #1 (DSA), Support #1 (SDA)
            return {
              alertText: output.getDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
          }
        } else if (
          config === 'modified' && data.inLine[data.me] === 1 &&
          !data.hadAccretion && data.role === 'dps'
        )
          return {
            alertText: relConfig === 'true'
              ? output.getDirTethers!({
                num: num,
                dir1: output[dir1]!(),
                dir2: output[dir2]!(),
              })
              : output.getBothTethers!({
                num: num,
              }),
          };

        return {
          infoText: output.twoBlackHoles!({
            num: num,
            dir1: output[dir1]!(),
            dir2: output[dir2]!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Damning Edict',
      type: 'StartsUsing',
      netRegex: { id: 'BB01', source: 'Chaos', capture: true },
      infoText: (_data, matches, output) => {
        return output.getBehindTarget!({ target: matches.source });
      },
      outputStrings: {
        getBehindTarget: {
          en: 'Get Behind ${target}',
          de: 'Hinter ${target}',
          fr: 'Placez-vous derrière ${target}',
          cn: '到${target}背后',
          ko: '${target} 뒤로',
        },
      },
    },
    {
      id: 'DMU P3  Black Hole 3, Nothingness 3',
      // Three Black Holes spawn, each cause three Nothingness
      // Needs a boolean to prevent extra firing when delay is added
      type: 'SpawnNpcExtra',
      netRegex: { tetherId: headMarkerData['blackHoleTether'], capture: false },
      condition: (data) => data.nothingnessTracker === 3,
      delaySeconds: 0.1, // Delay for AddCombatant
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        if (data.blackHoleTetherDirNums.length !== 3 || data.blackHoleTetherDisable)
          return;
        data.blackHoleTetherDisable = true;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const num = output.num!({ num: data.nothingnessTracker });
        const hadAccretion = data.hadAccretion;
        const line = data.inLine[data.me];
        const kefkaDir = data.kefkaTeleportDirNum;
        const dirNums = data.blackHoleTetherDirNums;

        // Convert Kefka dir to 4Dir
        const startDir = kefkaDir !== undefined
          ? Math.round(kefkaDir / 2) % 4
          : -1;
        const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
        const dir1 = sorted[0] !== undefined
          ? Directions.outputFromCardinalNum(sorted[0])
          : 'unknown';
        const dir2 = sorted[1] !== undefined
          ? Directions.outputFromCardinalNum(sorted[1])
          : 'unknown';
        const dir3 = sorted[2] !== undefined
          ? Directions.outputFromCardinalNum(sorted[2])
          : 'unknown';

        if (config !== 'none') {
          if (line === 1) {
            if (hadAccretion) {
              const relDir = relConfig === 'true' ? dir3 : 'clockwiseThree';
              return {
                alertText: output.getDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
            if (data.role === 'dps') {
              const relDir = relConfig === 'true' ? dir1 : 'clockwiseOne';
              return {
                alertText: output.getDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
            // Support #1
            const relDir = relConfig === 'true' ? dir2 : 'clockwiseTwo';
            return {
              alertText: output.getDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
          }

          if (line === 2 && !hadAccretion) {
            // Additional info for the next person grabbing
            const dsaOrModified = config === 'dsa' || config === 'modified';
            const roleSwap = dsaOrModified ? data.role === 'dps' : data.role !== 'dps';
            if (roleSwap) {
              // Tether to grab will change depending on role
              const sortedDir = dsaOrModified ? sorted[0] : sorted[1];
              const dir = sortedDir !== undefined
                ? Directions.outputFromCardinalNum(sortedDir)
                : 'unknown';
              const relDir = relConfig === 'true'
                ? dir
                : dsaOrModified
                ? 'clockwiseOne'
                : 'clockWiseTwo';

              // We could get the player they are taking from, but seems unnecessary at the time
              return {
                infoText: output.middleThenGetDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
          }
        }

        return {
          infoText: output.threeBlackHoles!({
            num: num,
            dir1: output[dir1]!(),
            dir2: output[dir2]!(),
            dir3: output[dir3]!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Black Hole 3, Nothingness 4',
      // One player needs to swap tether
      type: 'Ability',
      netRegex: { id: 'BAFC', source: 'Black Hole', capture: false },
      condition: (data) => data.nothingnessTracker === 4,
      suppressSeconds: 99999,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const tracker = data.nothingnessTracker;
        const num = output.num!({ num: tracker });
        const hadAccretion = data.hadAccretion;
        const line = data.inLine[data.me];

        if (config !== 'none') {
          const dsaOrModified = config === 'dsa' || config === 'modified';
          const roleKeep = dsaOrModified ? data.role !== 'dps' : data.role === 'dps';
          if (line === 1) {
            if (hadAccretion || roleKeep)
              return { infoText: output.keepTether!({ num: num }) };
            // DPS #1 (DSA/Modified), Support #1 (SDA)
            return { alertText: output.passTether!({ num: num }) };
          }
          if (line === 2 && !hadAccretion) {
            const roleSwap = dsaOrModified ? data.role === 'dps' : data.role !== 'dps';
            const kefkaDir = data.kefkaTeleportDirNum;
            const dirNums = data.blackHoleTetherDirNums;

            // Convert Kefka dir to 4Dir
            const startDir = kefkaDir !== undefined
              ? Math.round(kefkaDir / 2) % 4
              : -1;
            const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
            if (roleSwap) {
              // Tether to grab will change depending on role
              const sortedDir = dsaOrModified ? sorted[0] : sorted[1];
              const dir = sortedDir !== undefined
                ? Directions.outputFromCardinalNum(sortedDir)
                : 'unknown';
              const relDir = relConfig === 'true'
                ? dir
                : dsaOrModified
                ? 'clockwiseOne'
                : 'clockWiseTwo';

              // We could get the player they are taking from, but seems unnecessary at the time
              return {
                alertText: output.getDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
            // Additional info for the next person grabbing
            // Tether to grab will change depending on role
            const sortedDir2 = dsaOrModified ? sorted[1] : sorted[0];
            const dir2 = sortedDir2 !== undefined
              ? Directions.outputFromCardinalNum(sortedDir2)
              : 'unknown';
            const relDir = relConfig === 'true'
              ? dir2
              : dsaOrModified
              ? 'clockwiseTwo'
              : 'clockWiseOne';

            return {
              infoText: output.middleThenGetDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
          }
        }

        return { infoText: output.nothing!({ num: tracker }) };
      },
    },
    {
      id: 'DMU P3 Black Hole 3, Nothingness 5',
      // One player needs to swap tether
      type: 'Ability',
      netRegex: { id: 'BAFC', source: 'Black Hole', capture: false },
      condition: (data) => data.nothingnessTracker === 5,
      suppressSeconds: 99999,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const tracker = data.nothingnessTracker;
        const num = output.num!({ num: tracker });
        const hadAccretion = data.hadAccretion;
        const line = data.inLine[data.me];

        if (config !== 'none') {
          const dsaOrModified = config === 'dsa' || config === 'modified';
          const roleSwap = dsaOrModified ? data.role !== 'dps' : data.role === 'dps';
          if (line === 1) {
            if (hadAccretion)
              return { infoText: output.keepTether!({ num: num }) };
            if (roleSwap)
              return { alertText: output.passTether!({ num: num }) };
          }
          if (line === 2 && !hadAccretion) {
            if (roleSwap) {
              const kefkaDir = data.kefkaTeleportDirNum;
              const dirNums = data.blackHoleTetherDirNums;

              // Convert Kefka dir to 4Dir
              const startDir = kefkaDir !== undefined
                ? Math.round(kefkaDir / 2) % 4
                : -1;
              const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
              // Tether to grab will change depending on role
              const sortedDir = dsaOrModified ? sorted[1] : sorted[0];
              const dir = sortedDir !== undefined
                ? Directions.outputFromCardinalNum(sortedDir)
                : 'unknown';
              const relDir = relConfig === 'true'
                ? dir
                : dsaOrModified
                ? 'clockwiseTwo'
                : 'clockWiseOne';

              // We could get the player they are taking from, but seems unnecessary at the time
              return {
                alertText: output.getDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
            // DPS #2 (DSA/Modified), Support #2 (SDA)
            return { infoText: output.keepTether!({ num: num }) };
          }
        }
        return { infoText: output.nothing!({ num: tracker }) };
      },
    },
    {
      id: 'DMU P3 Look upon Me and Despair 1',
      // BAEC Look upon Me and Despair: Kefka falls on his right side across center of arena
      // Boss can be in different cardinal/intercardinals
      type: 'StartsUsing',
      netRegex: { id: 'BAEC', source: 'Kefka', capture: false },
      alertText: (_data, _matches, output) => output.outOfMiddle!(),
      outputStrings: {
        outOfMiddle: {
          en: 'Out Of Middle',
          de: 'Raus aus der Mitte',
          fr: 'Sortez du milieu',
          ja: '横へ',
          cn: '远离中间',
          ko: '가운데 피하기',
          tc: '遠離中間',
        },
      },
    },
    {
      id: 'DMU P3  Black Hole 4, Nothingness 6',
      // Three Black Holes spawn, each cause three Nothingness
      // Needs a boolean to prevent extra firing when delay is added
      type: 'SpawnNpcExtra',
      netRegex: { tetherId: headMarkerData['blackHoleTether'], capture: false },
      condition: (data) => data.nothingnessTracker === 6,
      delaySeconds: 0.1, // Delay for AddedCombatant
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        if (data.blackHoleTetherDirNums.length !== 3 || data.blackHoleTetherDisable)
          return;
        data.blackHoleTetherDisable = true;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const num = output.num!({ num: data.nothingnessTracker });
        const hadAccretion = data.hadAccretion;
        const line = data.inLine[data.me];
        const kefkaDir = data.kefkaTeleportDirNum;
        const dirNums = data.blackHoleTetherDirNums;

        // Convert Kefka dir to 4Dir
        const startDir = kefkaDir !== undefined
          ? Math.round(kefkaDir / 2) % 4
          : -1;
        const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
        const dir1 = sorted[0] !== undefined
          ? Directions.outputFromCardinalNum(sorted[0])
          : 'unknown';
        const dir2 = sorted[1] !== undefined
          ? Directions.outputFromCardinalNum(sorted[1])
          : 'unknown';
        const dir3 = sorted[2] !== undefined
          ? Directions.outputFromCardinalNum(sorted[2])
          : 'unknown';

        if (config !== 'none') {
          if (line === 2) {
            if (hadAccretion) {
              const relDir = relConfig === 'true'
                ? dir3
                : 'clockwiseThree';
              return {
                alertText: output.getDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
            if (data.role === 'dps') {
              const relDir = relConfig === 'true'
                ? dir1
                : 'clockwiseOne';
              return {
                alertText: output.getDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
            const relDir = relConfig === 'true'
              ? dir2
              : 'clockwiseTwo';
            // Support #2
            return {
              alertText: output.getDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
          }

          if (line === 3) {
            // Additional info for the next person grabbing
            const dsaOrModified = config === 'dsa' || config === 'modified';
            const roleSwap = dsaOrModified ? data.role === 'dps' : data.role !== 'dps';
            if (roleSwap) {
              // Tether to grab will change depending on role
              const sortedDir = dsaOrModified ? sorted[0] : sorted[1];
              const dir = sortedDir !== undefined
                ? Directions.outputFromCardinalNum(sortedDir)
                : 'unknown';
              const relDir = relConfig === 'true'
                ? dir
                : dsaOrModified
                ? 'clockwiseOne'
                : 'clockwiseTwo';

              // We could get the player they are taking from, but seems unnecessary at the time
              return {
                infoText: output.middleThenGetDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
          }
        }

        return {
          infoText: output.threeBlackHoles!({
            num: num,
            dir1: output[dir1]!(),
            dir2: output[dir2]!(),
            dir3: output[dir3]!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Black Hole 4, Nothingness 7',
      // One player needs to swap tether
      type: 'Ability',
      netRegex: { id: 'BAFC', source: 'Black Hole', capture: false },
      condition: (data) => data.nothingnessTracker === 7,
      suppressSeconds: 99999,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const tracker = data.nothingnessTracker;
        const num = output.num!({ num: tracker });
        const line = data.inLine[data.me];

        if (config !== 'none') {
          const dsaOrModified = config === 'dsa' || config === 'modified';
          const roleKeep = dsaOrModified ? data.role !== 'dps' : data.role === 'dps';
          const roleSwap = dsaOrModified ? data.role === 'dps' : data.role !== 'dps';
          if (line === 2) {
            if (data.hadAccretion || roleKeep)
              return { infoText: output.keepTether!({ num: num }) };
            // DPS #2 (DSA/Modified), Support #2 (SDA)
            return { alertText: output.passTether!({ num: num }) };
          }
          if (line === 3) {
            const kefkaDir = data.kefkaTeleportDirNum;
            const dirNums = data.blackHoleTetherDirNums;

            // Convert Kefka dir to 4Dir
            const startDir = kefkaDir !== undefined
              ? Math.round(kefkaDir / 2) % 4
              : -1;
            const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
            if (roleSwap) {
              // Tether to grab will change depending on role
              const sortedDir = dsaOrModified ? sorted[0] : sorted[1];
              const dir = sortedDir !== undefined
                ? Directions.outputFromCardinalNum(sortedDir)
                : 'unknown';
              const relDir = relConfig === 'true'
                ? dir
                : dsaOrModified
                ? 'clockwiseOne'
                : 'clockwiseTwo';

              // We could get the player they are taking from, but seems unnecessary at the time
              return {
                alertText: output.getDirTether!({
                  num: num,
                  dir: output[relDir]!(),
                }),
              };
            }
            // Additional info for the next person grabbing
            // Tether to grab will change depending on role
            const sortedDir2 = dsaOrModified ? sorted[1] : sorted[0];
            const dir2 = sortedDir2 !== undefined
              ? Directions.outputFromCardinalNum(sortedDir2)
              : 'unknown';
            const relDir = relConfig === 'true'
              ? dir2
              : dsaOrModified
              ? 'clockwiseTwo'
              : 'clockwiseOne';

            // We could get the player they are taking from, but seems unnecessary at the time
            return {
              infoText: output.middleThenGetDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
          }
        }

        return { infoText: output.nothing!({ num: tracker }) };
      },
    },
    {
      id: 'DMU P3 Black Hole 4, Nothingness 8',
      // One player needs to swap tether
      type: 'Ability',
      netRegex: { id: 'BAFC', source: 'Black Hole', capture: false },
      condition: (data) => data.nothingnessTracker === 8,
      suppressSeconds: 99999,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const tracker = data.nothingnessTracker;
        const num = output.num!({ num: tracker });
        const line = data.inLine[data.me];

        if (config !== 'none') {
          const dsaOrModified = config === 'dsa' || config === 'modified';
          const roleSwap = dsaOrModified ? data.role !== 'dps' : data.role === 'dps';
          const roleKeep = dsaOrModified ? data.role === 'dps' : data.role !== 'dps';
          if (line === 2) {
            if (data.hadAccretion)
              return { infoText: output.keepTether!({ num: num }) };
            if (roleSwap)
              return { alertText: output.passTether!({ num: num }) };
          }
          if (line === 3) {
            if (roleKeep)
              return { infoText: output.keepTether!({ num: num }) };
            // Support #3 (DSA/Modified), DPS #3 (SDA)
            const kefkaDir = data.kefkaTeleportDirNum;
            const dirNums = data.blackHoleTetherDirNums;

            // Convert Kefka dir to 4Dir
            const startDir = kefkaDir !== undefined
              ? Math.round(kefkaDir / 2) % 4
              : -1;
            const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
            // Tether to grab will change depending on role
            const sortedDir = dsaOrModified ? sorted[1] : sorted[0];
            const dir = sortedDir !== undefined
              ? Directions.outputFromCardinalNum(sortedDir)
              : 'unknown';
            const relDir = relConfig === 'true'
              ? dir
              : dsaOrModified
              ? 'clockwiseTwo'
              : 'clockwiseOne';

            // We could get the player they are taking from, but seems unnecessary at the time
            return {
              alertText: output.getDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
          }
        }
        return { infoText: output.nothing!({ num: tracker }) };
      },
    },
    {
      id: 'DMU P3 Black Hole 5, Nothingness 9',
      // Two Black Holes spawn, each cause a single Nothingness
      // Needs a boolean to prevent extra firing when delay is added
      type: 'SpawnNpcExtra',
      netRegex: { tetherId: headMarkerData['blackHoleTether'], capture: false },
      condition: (data) => data.nothingnessTracker === 9,
      delaySeconds: 0.1, // Delay for AddedCombatant
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        if (data.blackHoleTetherDirNums.length !== 2 || data.blackHoleTetherDisable)
          return;
        data.blackHoleTetherDisable = true;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const num = output.num!({ num: data.nothingnessTracker });
        const kefkaDir = data.kefkaTeleportDirNum;
        const dirNums = data.blackHoleTetherDirNums;

        // Convert Kefka dir to 4Dir
        const startDir = kefkaDir !== undefined
          ? Math.round(kefkaDir / 2) % 4
          : -1;
        const sorted = startDir !== -1 ? getCWOrderFromN(startDir, dirNums) : [];
        const dir1 = sorted[0] !== undefined
          ? Directions.outputFromCardinalNum(sorted[0])
          : 'unknown';
        const dir2 = sorted[1] !== undefined
          ? Directions.outputFromCardinalNum(sorted[1])
          : 'unknown';

        if ((config === 'dsa' || config === 'sda') && data.inLine[data.me] === 3) {
          const role = config === 'dsa' ? data.role === 'dps' : data.role !== 'dps';
          const dir = data.role === 'dps' ? dir1 : dir2;
          const relDir = relConfig === 'true'
            ? dir
            : data.role === 'dps'
            ? 'clockwiseOne'
            : 'clockwiseTwo';
          if (role) {
            return {
              alertText: output.getDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
          }
          // Support #3 (DSA), DPS #3 (SDA)
          return {
            alertText: output.getDirTether!({
              num: num,
              dir: output[relDir]!(),
            }),
          };
        } else if (
          config === 'modified' && data.role !== 'dps' &&
          data.inLine[data.me] === 3
        )
          return {
            alertText: relConfig === 'true'
              ? output.getDirTethers!({
                num: num,
                dir1: output[dir1]!(),
                dir2: output[dir2]!(),
              })
              : output.getBothTethers!({
                num: num,
              }),
          };

        return {
          infoText: output.twoBlackHoles!({
            num: num,
            dir1: output[dir1]!(),
            dir2: output[dir2]!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 White Hole + Boss Teleport Location',
      // Any players not healed to full will suffer 3s BBF Petrification
      // BD66 White Hole is a 4.7s castTime
      // We would use BAFC Nothnginess + 1.6s (time of Primordial Crust's BAFA Earthquake)
      // Which would be roughly 9.6s before the cast, however this conflicts
      // with Kefka's teleport, so the two calls have been merged
      type: 'ActorControlExtra',
      netRegex: { category: '0197', param1: '1E44', capture: true },
      condition: (data, matches) => matches.id === data.kefkaId && data.nothingnessTracker === 9,
      delaySeconds: 0.1, // Delayed for actor collect
      durationSeconds: 9.1, // Time until end of BD66 White Hole cast
      suppressSeconds: 99999,
      alertText: (data, _matches, output) => {
        // Get Boss, he has Unknown_9E8 buff and same one that casts Max
        const bossId = data.kefkaId ?? 0;

        const actor = data.actorPositions[bossId];
        if (actor === undefined)
          return;
        const dirNum = (Directions.hdgTo8DirNum(actor.heading) + 4) % 8;
        const dir = Directions.outputFrom8DirNum(dirNum);

        return output.text!({
          heal: output.fullHeal!(),
          dir: output.dirKefka!({ dir: output[dir]!() }),
        });
      },
      outputStrings: {
        ...Directions.outputStrings8Dir,
        fullHeal: {
          en: 'Heal to full',
          de: 'Voll heilen',
          fr: 'Soin complet',
          ja: 'HPを満タンに',
          cn: '奶满全队',
          ko: '체력 풀피로',
          tc: '補滿全隊',
        },
        dirKefka: {
          en: '${dir} Kefka',
          de: '${dir} Kefka',
          fr: '${dir} Kefka',
          cn: '${dir} 凯夫卡',
          ko: '${dir} 케프카',
        },
        text: {
          en: '${heal} + ${dir}',
          de: '${heal} + ${dir}',
          fr: '${heal} + ${dir}',
          cn: '${heal} + ${dir}',
          ko: '${heal} + ${dir}',
        },
      },
    },
    {
      id: 'DMU P3 Black Hole 6, Nothingness 10',
      // One Black Hole spawns, causes a single Nothingness
      // Black Hole actors are reused from previous Nothingness tethers
      type: 'Tether',
      netRegex: { id: headMarkerData['blackHoleTether'], capture: true },
      condition: (data) => data.nothingnessTracker === 10,
      delaySeconds: 0.1, // Delay for AddedCombatant
      suppressSeconds: 99999,
      response: (data, matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = blackHoleOutputStrings;

        const config = data.triggerSetConfig.blackHole;
        const relConfig = data.triggerSetConfig.blackHoleTether;
        const num = output.num!({ num: data.nothingnessTracker });
        const dirNum = data.blackHoleIdDirNums[matches.sourceId];
        const dir = dirNum === undefined
          ? 'unknown'
          : Directions.outputFromCardinalNum(dirNum);

        if (config !== 'none') {
          const role = config === 'sda' || config === 'modified'
            ? data.role === 'dps'
            : data.role !== 'dps';
          const relDir = relConfig === 'true' ? dir : 'clockwiseOne';
          if (data.inLine[data.me] === 3 && role)
            return {
              alertText: output.getDirTether!({
                num: num,
                dir: output[relDir]!(),
              }),
            };
        }
        return {
          infoText: output.oneBlackHole!({
            num: num,
            dir: output[dir]!(),
          }),
        };
      },
    },
    {
      id: 'DMU P3 Look upon Me and Despair 2',
      // BAED Look upon Me and Despair: Kefka falls on his left side across center of arena
      // He will get up afterwards and float in the center of arena, facing the same direction
      // Boss can be in different cardinal/intercardinals
      // This is split from BAEC as players may want to split groups for upcoming Stomp-a-Mole
      type: 'StartsUsing',
      netRegex: { id: 'BAED', source: 'Kefka', capture: false },
      alertText: (_data, _matches, output) => output.outOfMiddle!(),
      outputStrings: {
        outOfMiddle: {
          en: 'Out Of Middle',
          de: 'Raus aus der Mitte',
          fr: 'Sortez du milieu',
          ja: '横へ',
          cn: '远离中间',
          ko: '가운데 피하기',
          tc: '遠離中間',
        },
      },
    },
    {
      id: 'DMU P3 Blizzard III Puddles',
      // Earlier call for BB0F Blizzard III to get into position with Kefka Dir
      // Using last BAFC Nothingness
      // as it is slightly after the BAEE Look upon Me and Despair ability
      type: 'Ability',
      netRegex: { id: 'BAFC', source: 'Black Hole', capture: false },
      condition: (data) => data.nothingnessTracker === 11,
      durationSeconds: 8.6, // Time until BB0F cast
      suppressSeconds: 99999,
      infoText: (data, _matches, output) => {
        // Get Boss, he has Unknown_9E8 buff and same one that casts Max
        const bossId = data.kefkaId ?? 0;

        const actor = data.actorPositions[bossId];
        if (actor === undefined)
          return;
        const dirNum = (Directions.hdgTo8DirNum(actor.heading) + 4) % 8;
        const dir = Directions.outputFrom8DirNum(dirNum);

        return output.text!({ dir: output[dir]!() });
      },
      outputStrings: {
        ...Directions.outputStrings8Dir,
        text: {
          en: '${dir} Kefka: Bait Puddles x2',
          de: '${dir} Kefka: Flächen x2 ködern',
          fr: '${dir} Kefka : Attirez les flaques x2',
          cn: '${dir} 凯夫卡: 诱导放圈 x2',
          ko: '${dir} 케프카: 장판 유도 x2',
        },
      },
    },
    {
      id: 'DMU P3 Knock Down Collect and P5 Forsaken Counter',
      // For P3 Knock Down:
      //   Need to collect this and output later due to puddles
      //   Will also need this to determine the role that is stacking last
      type: 'HeadMarker',
      netRegex: { id: headMarkerData['stompStack'], capture: true },
      run: (data, matches) => {
        if (data.phase === 'p3')
          data.knockDownTarget = matches.target;
        else
          data.forsakenCount = data.forsakenCount + 1;
      },
    },
    {
      id: 'DMU P3 Knock Down 1 (Early)',
      type: 'HeadMarker',
      netRegex: { id: headMarkerData['stompStack'], capture: true },
      condition: (data) => data.phase === 'p3',
      durationSeconds: 2.6,
      suppressSeconds: 99999,
      infoText: (data, matches, output) => {
        const isDPSStack = data.party.isDPS(matches.target);
        const amDPS = data.role === 'dps';
        if ((isDPSStack && amDPS) || (!isDPSStack && !amDPS))
          return output.mechThenMech!({
            mech1: output.puddle!(),
            mech2: output.stack!(),
          });
        return output.mechThenMech!({
          mech1: output.puddle!(),
          mech2: output.towers!(),
        });
      },
      outputStrings: {
        puddle: {
          en: 'Puddle',
          de: 'Fläche',
          fr: 'Flaque',
          cn: '放圈',
          ko: '장판',
        },
        stack: Outputs.stackMarker,
        towers: {
          en: 'Towers',
          de: 'Türme',
          fr: 'Tours',
          ja: '塔を踏む',
          cn: '踩塔',
          ko: '탑',
          tc: '踩塔',
        },
        mechThenMech: {
          en: '${mech1} => ${mech2}',
          de: '${mech1} => ${mech2}',
          fr: '${mech1} => ${mech2}',
          cn: '${mech1} => ${mech2}',
          ko: '${mech1} => ${mech2}',
        },
      },
    },
    {
      id: 'DMU P3 Knock Down 1 State',
      // Using BB02 Knock Down (castbar)
      type: 'Ability',
      netRegex: { id: 'BB02', source: 'Chaos', capture: false },
      suppressSeconds: 99999,
      run: (data) => data.isKnockDown2 = true,
    },
    {
      id: 'DMU P3 Knock Down 1',
      // Using BB0D Blizzard III as the second puddle occurs after the stack marker
      // Log can have wrong source
      type: 'StartsUsing',
      netRegex: { id: 'BB0D', source: ['Exdeath', 'Kefka'], capture: false },
      durationSeconds: 2.8,
      suppressSeconds: 1,
      alertText: (data, _matches, output) => {
        const isSecondPuddle = data.isSecondPuddle;
        const target = data.knockDownTarget;
        if (!isSecondPuddle) {
          data.isSecondPuddle = true;
          return;
        }
        if (target === undefined)
          return;

        const isDPSStack = data.party.isDPS(target);
        const amDPS = data.role === 'dps';

        if ((isDPSStack && amDPS) || (!isDPSStack && !amDPS))
          return output.mechThenMech!({
            mech1: output.stackMiddle!(),
            mech2: output.towers!(),
          });
        return output.mechThenMech!({
          mech1: output.getTowers!(),
          mech2: output.stack!(),
        });
      },
      outputStrings: {
        getTowers: Outputs.getTowers,
        stackMiddle: {
          en: 'Stack Middle',
          de: 'Mittig sammeln',
          fr: 'Packez-vous au milieu',
          ja: '中央で頭割り',
          cn: '中间分摊',
          ko: '중앙에서 쉐어',
          tc: '中間分攤',
        },
        towers: {
          en: 'Towers',
          de: 'Türme',
          fr: 'Tours',
          ja: '塔を踏む',
          cn: '踩塔',
          ko: '탑',
          tc: '踩塔',
        },
        stack: Outputs.stackMarker,
        mechThenMech: {
          en: '${mech1} => ${mech2}',
          de: '${mech1} => ${mech2}',
          fr: '${mech1} => ${mech2}',
          cn: '${mech1} => ${mech2}',
          ko: '${mech1} => ${mech2}',
        },
      },
    },
    {
      id: 'DMU P3 Knock Down 2',
      type: 'HeadMarker',
      netRegex: { id: headMarkerData['stompStack'], capture: true },
      condition: (data) => data.isKnockDown2 && data.phase === 'p3',
      alertText: (data, matches, output) => {
        const isDPSStack = data.party.isDPS(matches.target);
        const amDPS = data.role === 'dps';

        if ((isDPSStack && amDPS) || (!isDPSStack && !amDPS))
          return output.stackMiddle!();
        return output.getTowers!();
      },
      outputStrings: {
        getTowers: Outputs.getTowers,
        stackMiddle: {
          en: 'Stack Middle',
          de: 'Mittig sammeln',
          fr: 'Packez-vous au milieu',
          ja: '中央で頭割り',
          cn: '中间分摊',
          ko: '중앙에서 쉐어',
          tc: '中間分攤',
        },
      },
    },
    {
      id: 'DMU P3 Blizzard III State',
      type: 'StartsUsing',
      netRegex: { id: 'BB11', source: 'Exdeath', capture: false },
      run: (data) => data.blizzardStarted = true,
    },
    {
      id: 'DMU P3 Blizzard III Keep Moving (Tower Role)',
      // In order to avoid 3s D98 Deep Freeze
      // Players also need to avoid BB05 Big Bang at this time as well
      // BB05 Big Bang goes off at the stack locations
      type: 'StartsUsing',
      netRegex: { id: 'BB11', source: 'Exdeath', capture: true },
      condition: (data) => {
        const target = data.knockDownTarget;
        // Output if we don't have a stack marker target
        if (target === undefined)
          return true;

        const isDPSStack = data.party.isDPS(target);
        const amDPS = data.role === 'dps';
        // Only output to the role that was getting towers
        return (isDPSStack && !amDPS) || (!isDPSStack && amDPS);
      },
      durationSeconds: (_data, matches) => parseFloat(matches.castTime),
      infoText: (_data, _matches, output) => output.keepMoving!(),
      outputStrings: {
        keepMoving: Outputs.moveAround,
      },
    },
    {
      id: 'DMU P3 Blizzard III Keep Moving (Stack Role)',
      // BB03 Knock Down happens after BB11 Blizzard III startsCasting
      // For players that are stacked, they need a later call
      type: 'Ability',
      netRegex: { id: 'BB03', source: 'Chaos', capture: false },
      condition: (data) => {
        const target = data.knockDownTarget;
        // Don't trigger without stack and only trigger on second Knock Down
        if (target === undefined || !data.blizzardStarted)
          return false;

        const isDPSStack = data.party.isDPS(target);
        const amDPS = data.role === 'dps';
        // Only output to the role that was stacking
        return (isDPSStack && amDPS) || (!isDPSStack && !amDPS);
      },
      durationSeconds: 3.2, // Time when BB11 Blizzard will have ended (~3.121s)
      suppressSeconds: 1,
      infoText: (_data, _matches, output) => output.keepMoving!(),
      outputStrings: {
        keepMoving: Outputs.moveAround,
      },
    },
    {
      id: 'DMU P4 Chaos and Neo Exdeath Debuff Collect',
      // In the count field of Effect 808, the bosses receive these values:
      // Fake Chaos: 45F
      // True Chaos: 460
      // Fake Neo Exdeath: 461
      // True Neo Exdeath: 462
      type: 'GainsEffect',
      netRegex: {
        effectId: '808',
        count: ['45F', '460', '461', '462'],
        capture: true,
      },
      run: (data, matches) => {
        const count = matches.count;
        const isTrue = count === '460' || (count === '462')
          ? true
          : false;
        // These always come out in order
        if (data.areFirstDebuffsTrue === undefined)
          data.areFirstDebuffsTrue = isTrue;
        else if (data.areSecondDebuffsTrue === undefined)
          data.areSecondDebuffsTrue = isTrue;
        else if (data.areThirdDebuffsTrue === undefined)
          data.areThirdDebuffsTrue = isTrue;
        else if (data.areFourthDebuffsTrue === undefined)
          data.areFourthDebuffsTrue = isTrue;
        // Last two are not needed as the next is a double negative and last
        // has unique cast ids for true/fake
      },
    },
    {
      id: 'DMU P4 Second and Fourth Debuffs (Early)',
      // Using BB20 Inferno / BB21 Tsunami
      // Source can be innaccurate
      type: 'StartsUsing',
      netRegex: { id: ['BB20', 'BB21'], capture: true },
      delaySeconds: 1, // Delay for boss true/false effect and avoid TTS AoE conflict
      infoText: (data, matches, output) => {
        const isTrue = data.areFourthDebuffsTrue !== undefined
          ? data.areFourthDebuffsTrue
          : data.areSecondDebuffsTrue;
        if (isTrue === undefined)
          return; // Failed to capture true/false

        const isInferno = matches.id === 'BB20';
        if (isInferno)
          return isTrue ? output.puddlesFirst!() : output.donutsFirst!();
        return isTrue ? output.donutsSecond!() : output.puddlesSecond!();
      },
      outputStrings: {
        puddlesFirst: {
          en: 'Puddles First',
          de: 'Flächen zuerst',
          fr: 'Flaques d\'abord',
          cn: '圈1',
          ko: '첫 번째 장판',
        },
        puddlesSecond: {
          en: 'Puddles Second',
          de: 'Flächen danach',
          fr: 'Flaques ensuite',
          cn: '圈2',
          ko: '두 번째 장판',
        },
        donutsFirst: {
          en: 'Donuts First',
          de: 'Donuts zuerst',
          fr: 'Donuts d\'abord',
          cn: '环1',
          ko: '첫 번째 도넛',
        },
        donutsSecond: {
          en: 'Donuts Second',
          de: 'Donuts danach',
          fr: 'Donuts ensuite',
          cn: '环2',
          ko: '두 번째 도넛',
        },
      },
    },
    {
      id: 'DMU P4 Grand Cross Counter',
      type: 'StartsUsing',
      netRegex: { id: 'BB14', source: 'Neo Exdeath', capture: false },
      run: (data) => data.grandCrossCount = data.grandCrossCount + 1,
    },
    {
      id: 'DMU P4 Grand Cross',
      // 8.7s castTime
      type: 'StartsUsing',
      netRegex: { id: 'BB14', source: 'Neo Exdeath', capture: true },
      delaySeconds: (_data, matches) => parseFloat(matches.castTime) - 5,
      response: Responses.aoe(),
    },
    {
      id: 'DMU P4 Debuff Collect',
      // Neo Exdeath Debuffs Cast 1: (12:28.672)
      // 15A7 Cursed Shriek x2 60s                        =>          13:28.672
      // 15A8 Forked Lightning x2 76s or 51s              => 13:19.578          13:44.672
      // 15A9 Compressed Water x2 76s or 51s              => 13:19.578          13:44.672
      // 15AA Acceleration Bomb (2 Long 76s, 2 Short 51s) => 13:19.672          13:44.672
      // Chaos Debuffs 1: (12:34.341)
      // 15AC Dynamic Fluid x8 84s or 15AB Entropy x8 60s => 13:58.341          13:35.485
      // Neo Exdeath Debuffs Cast 2: (12:43.578)
      // 15A8 Forked Lightning x2 36s or 61s              => 13:19.578          13.44.578
      // 15A7 Cursed Shriek x2 69s                        => 13:52.578
      // 15A9 Compressed Water x2 36s or 61s              => 13:19.578          13.44.578
      // 15AA Acceleration Bomb (2 Long 61s, 2 Short 36s) => 13:19.578          13:44.578
      // Chaos Debuffs 2: 12:50.485
      // 15AB Entropy x8 45s or 15AC Dynamic Fluid 8x 69s => 13:35.485          13:58.341
      // Neo Exdeath Debuffs Cast 3: (13:00.002)
      // 15A5 White Wound or 1317 (Fake)
      // 15A6 Black Wound or 1318 (Fake)
      // 1558 Beyond Death (Fake) or 566 x4 15s           => 13:15.002
      // 1C6 Allagan Field x4 15s                         => 13:15.002
      // Neo Exdeath Final: (13:11.383)
      // 1317 White Wound (Fake) or 15A5 White Wound
      // 1318 Black Wound (Fake) or 15A6 Black Wound
      //
      // For Neo Exdeath, after the second Grand Cross cast there will be:
      // 1 Support, 1 DPS with Short 3-Person Stack (Compressed Water and/or Fake Forked Lightning)
      // 1 Support, 1 DPS with Long 3-Person Stack (Compressed Water and/or Fake Forked Lightning)
      // 1 Support, 1 DPS with Short Gaze (Cursed Shriek or Fake Cursed Shriek)
      // 1 Support, 1 DPS with Long Gaze (Cursed Shriek or Fake Cursed Shriek)
      // 2 Support, 2 DPS with Short Stillness (Acceleration Bomb or Fake Acceleration Bomb)
      // 2 Support, 2 DPS with Long Stillness (Acceleration Bomb or Fake Acceleration Bomb)
      // 1st and 2nd set debuffs can swap Forked + Compressed Timings
      // For 3rd set of debuffs we do not need to know real/fake:
      // Allagan Field players swap their color by getting hit with opposite color Angilight
      // Beyond Death field players keep their color by getting hit with same colore Antilight
      // Entropy and Dynamic Fluids debuffs can be 2nd or 4rth, but resolution is at same time
      type: 'GainsEffect',
      netRegex: {
        effectId: [
          '15A5',
          '15A6',
          '15A7',
          '15A8',
          '15A9',
          '15AA',
          '1317',
          '1318',
          '1558',
          '566',
          '1C6',
        ],
        capture: true,
      },
      run: (data, matches) => {
        const target = matches.target;
        const id = matches.effectId;
        const duration = parseFloat(matches.duration);

        // Cursed Shriek
        if (id === '15A7') {
          if (duration < 61)
            data.shortShriekPlayers.push(target);
          else
            data.longShriekPlayers.push(target);
        } else if (id === '15A8') {
          // Forked Lightning
          if (duration < 52) { // Capture both 51s and 36s
            if (data.isFirstDebuffShort === undefined)
              data.isFirstDebuffShort = true;
            data.shortForkedPlayers.push(target);
          } else {
            if (data.isFirstDebuffShort === undefined)
              data.isFirstDebuffShort = false;
            data.longForkedPlayers.push(target);
          }
        } else if (id === '15A9') {
          // Compressed Water
          if (duration < 52) { // Capture both 51s and 36s
            data.shortCompressedPlayers.push(target);
          } else
            data.longCompressedPlayers.push(target);
        } else if (id === '15AA') {
          // Acceleration Bomb
          if (duration < 37)
            data.secondShortBombPlayers.push(target);
          else if (duration < 52)
            data.firstShortBombPlayers.push(target);
          else if (duration < 62)
            data.secondLongBombPlayers.push(target);
          else
            data.firstLongBombPlayers.push(target);
        } else if (data.me === target) {
          // Cast 5 / 6 Debuffs
          if (id === '1558' || id === '566')
            data.deathOrField = 'death';
          else if (id === '1C6')
            data.deathOrField = 'field';
          else if (id === '1317' || id === '15A5')
            data.wound = 'white';
          else if (id === '1318' || id === '15A6')
            data.wound = 'black';
        }
      },
    },
    {
      id: 'DMU P4 Tsunami/Inferno and First Debuffs (Early)',
      // Tsunami/Inferno are 8.7s castTime, but a delay of 5s leads to TTS overlap
      // The two are merged resulting in a delay of ~4.7s
      // Cast 1:
      // 15A7 Cursed Shriek x2 60s
      // 15A8 Forked Lightning x2 76s or 51s
      // 15A9 Compressed Water x2 76s or 51s
      // 15AA Acceleration Bomb (2 Long 76s, 2 Short 51s)
      type: 'GainsEffect',
      netRegex: { effectId: ['15A7', '15A8', '15A9', '15AA'], capture: true },
      condition: Conditions.targetIsYou(),
      delaySeconds: 0.1,
      suppressSeconds: 99999,
      infoText: (data, _matches, output) => {
        const isTrue = data.areFirstDebuffsTrue;
        const isShort = data.isFirstDebuffShort;
        if (isTrue === undefined || isShort === undefined)
          return output.aoe!();

        const hasShreik = data.shortShriekPlayers.includes(data.me);
        const hasFork = isShort
          ? data.shortForkedPlayers.includes(data.me)
          : data.longForkedPlayers.includes(data.me);
        const hasCompressed = isShort
          ? data.shortCompressedPlayers.includes(data.me)
          : data.longCompressedPlayers.includes(data.me);
        const hasFirstBomb = data.firstShortBombPlayers.includes(data.me);
        const hasSecondBomb = data.firstLongBombPlayers.includes(data.me);

        // Shriek players always are short bomb
        // This will be two players
        if (hasShreik)
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: output.firstGazeAndBomb!({
              gaze: isTrue ? output.gaze!() : output.fakeGaze!(),
              bomb: isTrue ? output.bomb!() : output.fakeBomb!(),
            }),
          });

        // Remaing 6 players will get one debuff
        if ((hasFork && isTrue) || (hasCompressed && !isTrue))
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: isShort
              ? output.spreadFirst!({ mech: output.spread!() })
              : output.spreadSecond!({ mech: output.spread!() }),
          });
        if ((hasFork && !isTrue) || (hasCompressed && isTrue))
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: isShort
              ? output.stackFirst!({ mech: output.stack!() })
              : output.stackSecond!({ mech: output.stack!() }),
          });
        if (hasFirstBomb)
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: output.bombFirst!({
              mech: isTrue ? output.bomb!() : output.fakeBomb!(),
            }),
          });
        if (hasSecondBomb)
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: output.bombSecond!({
              mech: isTrue ? output.bomb!() : output.fakeBomb!(),
            }),
          });

        // No debuff, they will be a stack player
        return output.aoeDebuff!({
          aoe: output.aoe!(),
          debuff: isShort
            ? output.stackFirstNoDebuff!({ mech: output.stack!() })
            : output.stackSecondNoDebuff!({ mech: output.stack!() }),
        });
      },
      outputStrings: {
        aoe: Outputs.aoe,
        aoeDebuff: {
          en: '${aoe} + ${debuff}',
          de: '${aoe} + ${debuff}',
          fr: '${aoe} + ${debuff}',
          cn: '${aoe} + ${debuff}',
          ko: '${aoe} + ${debuff}',
        },
        firstGazeAndBomb: {
          en: '${gaze} + ${bomb} on YOU First',
          de: '${gaze} + ${bomb} zuerst auf DIR',
          fr: '${gaze} + ${bomb} sur VOUS en premier',
          cn: '${gaze} + ${bomb} 点名1',
          ko: '첫 번째 ${gaze} + ${bomb} 대상자',
        },
        gaze: {
          en: 'Look Away',
          de: 'Wegschauen',
          fr: 'Détournez le regard',
          cn: '背对',
          ko: '시선 피하기',
        },
        fakeGaze: {
          en: 'Look At',
          de: 'Hinschauen',
          fr: 'Regardez',
          cn: '面向',
          ko: '바라보기',
        },
        spreadFirst: {
          en: '${mech} on YOU First',
          de: '${mech} zuerst auf DIR',
          fr: '${mech} sur VOUS en premier',
          cn: '${mech} 点名1',
          ko: '첫 번째 ${mech} 대상자',
        },
        stackFirst: {
          en: '${mech} on YOU First',
          de: '${mech} zuerst auf DIR',
          fr: '${mech} sur VOUS en premier',
          cn: '${mech} 点名1',
          ko: '첫 번째 ${mech} 대상자',
        },
        stackFirstNoDebuff: {
          en: 'No Debuff, ${mech} First',
          de: 'Kein Debuff, ${mech} zuerst',
          fr: 'Pas de debuff, ${mech} en premier',
          cn: '无BUFF, ${mech} 1',
          ko: '디버프 없음, 첫 번째 ${mech}',
        },
        bombFirst: {
          en: '${mech} on YOU First',
          de: '${mech} zuerst auf DIR',
          fr: '${mech} sur VOUS en premier',
          cn: '${mech} 点名1',
          ko: '첫 번째 ${mech} 대상자',
        },
        stackSecondNoDebuff: {
          en: 'No Debuff, ${mech} Second',
          de: 'Kein Debuff, ${mech} danach',
          fr: 'Pas de debuff, ${mech} en second',
          cn: '无BUFF, ${mech} 2',
          ko: '디버프 없음, 두 번째 ${mech}',
        },
        stackSecond: {
          en: '${mech} on YOU Second',
          de: '${mech} danach auf DIR',
          fr: '${mech} sur VOUS en second',
          cn: '${mech} 点名2',
          ko: '두 번째 ${mech} 대상자',
        },
        spreadSecond: {
          en: '${mech} on YOU Second',
          de: '${mech} danach auf DIR',
          fr: '${mech} sur VOUS en second',
          cn: '${mech} 点名2',
          ko: '두 번째 ${mech} 대상자',
        },
        bombSecond: {
          en: '${mech} on YOU Second',
          de: '${mech} danach auf DIR',
          fr: '${mech} sur VOUS en second',
          cn: '${mech} 点名2',
          ko: '두 번째 ${mech} 대상자',
        },
        stack: Outputs.stackMarker,
        spread: Outputs.spread,
        bomb: {
          en: 'Stillness',
          de: 'Stillstehen',
          fr: 'Immobilité',
          cn: '停停停',
          ko: '정지',
        },
        fakeBomb: {
          en: 'Motion',
          de: 'Bewegen',
          fr: 'Mouvement',
          cn: '动动动',
          ko: '움직이기',
        },
      },
    },
    {
      id: 'DMU P4 Entropy/Dynamic Fluid Collect',
      // 15AB Entropy
      // 15AC Dynamic Fluid
      type: 'GainsEffect',
      netRegex: { effectId: ['15AB', '15AC'], capture: true },
      suppressSeconds: 1,
      run: (data, matches) => {
        const duration = parseFloat(matches.duration);
        // These could be undefined if the true/false trigger fails to collect
        // Checking for undefined should be handled in an output trigger

        if (matches.effectId === '15AB') {
          data.isEntropyTrue = duration > 46
            ? data.areSecondDebuffsTrue
            : data.areFourthDebuffsTrue;
          return;
        }
        data.isFluidTrue = duration > 83
          ? data.areSecondDebuffsTrue
          : data.areFourthDebuffsTrue;
      },
    },
    {
      id: 'DMU P4 Tsunami/Inferno and Third Debuffs (Early)',
      // Cast 2:
      // 15A8 Forked Lightning x2 36s or 61s
      // 15A7 Cursed Shriek x2 69s
      // 15A9 Compressed Water x2 36s or 61s
      // 15AA Acceleration Bomb (2 Long 61s, 2 Short 36s)
      type: 'GainsEffect',
      netRegex: { effectId: ['15A7', '15A8', '15A9', '15AA'], capture: true },
      condition: (data, matches) => {
        return data.me === matches.target && data.grandCrossCount === 2;
      },
      delaySeconds: 0.1,
      suppressSeconds: 99999,
      infoText: (data, _matches, output) => {
        const isTrue = data.areThirdDebuffsTrue;
        const isShort = data.isFirstDebuffShort;
        if (isTrue === undefined || isShort === undefined)
          return output.aoe!();

        const hasShreik = data.longShriekPlayers.includes(data.me);
        const hasFork = isShort
          ? data.longForkedPlayers.includes(data.me)
          : data.shortForkedPlayers.includes(data.me);
        const hasCompressed = isShort
          ? data.longCompressedPlayers.includes(data.me)
          : data.shortCompressedPlayers.includes(data.me);
        const hasFirstBomb = data.secondShortBombPlayers.includes(data.me);
        const hasSecondBomb = data.secondLongBombPlayers.includes(data.me);

        // Shriek players always are short bomb
        // This will be two players
        if (hasShreik)
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: output.secondGazeAndBomb!({
              gaze: isTrue ? output.gaze!() : output.fakeGaze!(),
              bomb: isTrue ? output.bomb!() : output.fakeBomb!(),
            }),
          });

        // Remaing 6 players will get one debuff
        if ((hasFork && isTrue) || (hasCompressed && !isTrue))
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: isShort
              ? output.spreadSecond!({ mech: output.spread!() })
              : output.spreadFirst!({ mech: output.spread!() }),
          });
        if ((hasFork && !isTrue) || (hasCompressed && isTrue))
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: isShort
              ? output.stackSecond!({ mech: output.stack!() })
              : output.stackFirst!({ mech: output.stack!() }),
          });
        if (hasFirstBomb)
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: output.bombFirst!({
              mech: isTrue ? output.bomb!() : output.fakeBomb!(),
            }),
          });
        if (hasSecondBomb)
          return output.aoeDebuff!({
            aoe: output.aoe!(),
            debuff: output.bombSecond!({
              mech: isTrue ? output.bomb!() : output.fakeBomb!(),
            }),
          });

        // No debuff, they will be a stack player
        return output.aoeDebuff!({
          aoe: output.aoe!(),
          debuff: isShort
            ? output.stackSecondNoDebuff!({ mech: output.stack!() })
            : output.stackFirstNoDebuff!({ mech: output.stack!() }),
        });
      },
      outputStrings: {
        aoe: Outputs.aoe,
        aoeDebuff: {
          en: '${aoe} + ${debuff}',
          de: '${aoe} + ${debuff}',
          fr: '${aoe} + ${debuff}',
          cn: '${aoe} + ${debuff}',
          ko: '${aoe} + ${debuff}',
        },
        secondGazeAndBomb: {
          en: '${gaze} + ${bomb} on YOU Second',
          de: '${gaze} + ${bomb} danach auf DIR',
          fr: '${gaze} + ${bomb} sur VOUS en second',
          cn: '${gaze} + ${bomb} 点名2',
          ko: '두 번째 ${gaze} + ${bomb} 대상자',
        },
        gaze: {
          en: 'Look Away',
          de: 'Wegschauen',
          fr: 'Détournez le regard',
          cn: '背对',
          ko: '시선 피하기',
        },
        fakeGaze: {
          en: 'Look At',
          de: 'Hinschauen',
          fr: 'Regardez',
          cn: '面向',
          ko: '바라보기',
        },
        spreadFirst: {
          en: '${mech} on YOU First',
          de: '${mech} zuerst auf DIR',
          fr: '${mech} sur VOUS en premier',
          cn: '${mech} 点名1',
          ko: '첫 번째 ${mech} 대상자',
        },
        stackFirst: {
          en: '${mech} on YOU First',
          de: '${mech} zuerst auf DIR',
          fr: '${mech} sur VOUS en premier',
          cn: '${mech} 点名1',
          ko: '첫 번째 ${mech} 대상자',
        },
        bombFirst: {
          en: '${mech} on YOU First',
          de: '${mech} zuerst auf DIR',
          fr: '${mech} sur VOUS en premier',
          cn: '${mech} 点名1',
          ko: '첫 번째 ${mech} 대상자',
        },
        stackFirstNoDebuff: {
          en: 'No Debuff, ${mech} First',
          de: 'Kein Debuff, ${mech} zuerst',
          fr: 'Pas de debuff, ${mech} en premier',
          cn: '无BUFF, ${mech} 点名1',
          ko: '디버프 없음, 첫 번째 ${mech}',
        },
        stackSecondNoDebuff: {
          en: 'No Debuff, ${mech} Second',
          de: 'Kein Debuff, ${mech} danach',
          fr: 'Pas de debuff, ${mech} en second',
          cn: '无BUFF, ${mech} 点名2',
          ko: '디버프 없음, 두 번째 ${mech}',
        },
        spreadSecond: {
          en: '${mech} on YOU Second',
          de: '${mech} danach auf DIR',
          fr: '${mech} sur VOUS en second',
          cn: '${mech} 点名2',
          ko: '두 번째 ${mech} 대상자',
        },
        stackSecond: {
          en: '${mech} on YOU Second',
          de: '${mech} danach auf DIR',
          fr: '${mech} sur VOUS en second',
          cn: '${mech} 点名2',
          ko: '두 번째 ${mech}',
        },
        bombSecond: {
          en: '${mech} on YOU Second',
          de: '${mech} danach auf DIR',
          fr: '${mech} sur VOUS en second',
          cn: '${mech} 点名2',
          ko: '두 번째 ${mech} 대상자',
        },
        stack: Outputs.stackMarker,
        spread: Outputs.spread,
        bomb: {
          en: 'Stillness',
          de: 'Stillstehen',
          fr: 'Immobilité',
          cn: '停停停',
          ko: '정지',
        },
        fakeBomb: {
          en: 'Motion',
          de: 'Bewegen',
          fr: 'Mouvement',
          cn: '动动动',
          ko: '움직이기',
        },
      },
    },
    {
      id: 'DMU P4 Fifth Debuffs',
      // Neo Exdeath Debuffs Cast 3
      // 1317 White Wound (Fake) or 15A5 White Wound
      // 1318 Black Wound (Fake) or 15A6 Black Wound
      // 1558 Beyond Death (Fake) or 566 Beyond Death
      // 1C6 Allagan Field
      type: 'GainsEffect',
      netRegex: {
        effectId: ['1317', '15A5', '1318', '15A6', '566', '1558', '1C6'],
        capture: true,
      },
      condition: Conditions.targetIsYou(),
      delaySeconds: 0.1,
      suppressSeconds: 99999,
      infoText: (data, _matches, output) => {
        const wound = data.wound;
        const deathOrField = data.deathOrField;
        if (wound === undefined || deathOrField === undefined)
          return;

        return output.debuffsOnYou!({
          wound: output[wound]!(),
          deathOrField: output[deathOrField]!(),
        });
      },
      outputStrings: {
        death: {
          en: 'Death',
          de: 'Tod',
          fr: 'Outre-mort',
          cn: '超越死亡',
          ko: '죽음 초월',
        },
        field: {
          en: 'Field',
          de: 'Feld',
          fr: 'Champ allagois',
          cn: '亚拉戈领域',
          ko: '알라그 필드',
        },
        white: {
          en: 'Purple Debuff',
          de: 'Violetter Debuff',
          fr: 'Debuff violet',
          cn: '紫buff',
          ko: '보라색 디버프',
        },
        black: {
          en: 'Blue Debuff',
          de: 'Blauer Debuff',
          fr: 'Debuff bleu',
          cn: '蓝buff',
          ko: '파란색 디버프',
        },
        debuffsOnYou: {
          en: '${wound} + ${deathOrField} on YOU',
          de: '${wound} + ${deathOrField} auf DIR',
          fr: '${wound} + ${deathOrField} sur VOUS',
          cn: '${wound} + ${deathOrField} 点名',
          ko: '${wound} + ${deathOrField} 대상자',
        },
      },
    },
    {
      id: 'DMU P4 Flood of Naught',
      type: 'StartsUsing',
      netRegex: { id: ['C392', 'C393', 'C3A1', 'C3A2'], source: 'Neo Exdeath', capture: true },
      alertText: (data, matches, output) => {
        const wound = data.wound;
        const deathOrField = data.deathOrField;
        if (wound === undefined || deathOrField === undefined)
          return;

        const id = matches.id;
        const isFloodTrue = id === 'C392' || id === 'C393';
        const isBlueLeft = id === 'C3A2' || id === 'C393'; // Our left
        const keep = (deathOrField === 'death' && isFloodTrue) ||
          (deathOrField === 'field' && !isFloodTrue);

        const laser = output[deathOrField]!({
          color: keep
            ? output[wound]!()
            : wound === 'white'
            ? output.black!()
            : output.white!(),
          dir: (keep && wound === 'white' && isBlueLeft) ||
              (keep && wound === 'black' && !isBlueLeft) ||
              (!keep && wound === 'white' && !isBlueLeft) ||
              (!keep && wound === 'black' && isBlueLeft)
            ? output.right!()
            : output.left!(),
        });

        const is1stTrue = data.areFirstDebuffsTrue;
        const is2ndTrue = data.areThirdDebuffsTrue;
        const isFirstShort = data.isFirstDebuffShort;
        if (is1stTrue === undefined || is2ndTrue === undefined || isFirstShort === undefined)
          return laser;
        const isShortTrue = isFirstShort ? is1stTrue : is2ndTrue;

        const hasFork = data.shortForkedPlayers.includes(data.me);
        const hasCompressed = data.shortCompressedPlayers.includes(data.me);
        const hasFirstBomb = data.firstShortBombPlayers.includes(data.me);
        const hasSecondBomb = data.secondShortBombPlayers.includes(data.me);
        const isBombTrue = hasFirstBomb ? is1stTrue : is2ndTrue;

        const hasSpread = (hasFork && isShortTrue) || (hasCompressed && !isShortTrue);
        const hasStack = (hasFork && !isShortTrue) || (hasCompressed && isShortTrue);
        const hasBomb = hasFirstBomb || hasSecondBomb;

        // Handle 2 Mechs
        if (hasSpread && hasBomb)
          return output.laserThenForkBomb!({
            mech1: laser,
            mech2: output.spread!(),
            mech3: isBombTrue ? output.bomb!() : output.fakeBomb!(),
          });
        if (hasStack && hasBomb)
          return output.laserThenCompressedBomb!({
            mech1: laser,
            mech2: output.stack!(),
            mech3: isBombTrue ? output.bomb!() : output.fakeBomb!(),
          });
        if (hasSpread)
          return output.laserThenSpread!({
            mech1: laser,
            mech2: output.spread!(),
          });
        if (hasStack)
          return output.laserThenStack!({
            mech1: laser,
            mech2: output.stack!(),
          });
        if (hasBomb)
          return output.laserThenBomb!({
            mech1: laser,
            mech2: isBombTrue ? output.bomb!() : output.fakeBomb!(),
            mech3: output.stack!(),
          });
        // Has either nothing or long debuffs
        return output.laserThenNoDebuff!({
          mech1: laser,
          mech2: output.noDebuff!(),
        });
      },
      outputStrings: {
        death: {
          en: 'Stand in ${color} (${dir})',
          de: 'In ${color} stehen (${dir})',
          fr: 'Placez-vous dans ${color} (${dir})',
          cn: '站在 ${color} (${dir})',
          ko: '${color}에 서기 (${dir})',
        },
        field: {
          en: 'Stand in ${color} (${dir})',
          de: 'In ${color} stehen (${dir})',
          fr: 'Placez-vous dans ${color} (${dir})',
          cn: '站在 ${color} (${dir})',
          ko: '${color}에 서기 (${dir})',
        },
        white: {
          en: 'Purple',
          de: 'Violett',
          fr: 'Violet',
          cn: '紫',
          ko: '보라색',
        },
        black: {
          en: 'Blue',
          de: 'Blau',
          fr: 'Bleu',
          cn: '蓝',
          ko: '파란색',
        },
        left: Outputs.left,
        right: Outputs.right,
        laserThenSpread: {
          en: '${mech1} => ${mech2}',
          de: '${mech1} => ${mech2}',
          fr: '${mech1} => ${mech2}',
          cn: '${mech1} => ${mech2}',
          ko: '${mech1} => ${mech2}',
        },
        laserThenStack: {
          en: '${mech1} => ${mech2}',
          de: '${mech1} => ${mech2}',
          fr: '${mech1} => ${mech2}',
          cn: '${mech1} => ${mech2}',
          ko: '${mech1} => ${mech2}',
        },
        laserThenBomb: {
          en: '${mech1} => ${mech2} + ${mech3}',
          de: '${mech1} => ${mech2} + ${mech3}',
          fr: '${mech1} => ${mech2} + ${mech3}',
          cn: '${mech1} => ${mech2} + ${mech3}',
          ko: '${mech1} => ${mech2} + ${mech3}',
        },
        laserThenForkBomb: {
          en: '${mech1} => ${mech2} + ${mech3}',
          de: '${mech1} => ${mech2} + ${mech3}',
          fr: '${mech1} => ${mech2} + ${mech3}',
          cn: '${mech1} => ${mech2} + ${mech3}',
          ko: '${mech1} => ${mech2} + ${mech3}',
        },
        laserThenCompressedBomb: {
          en: '${mech1} => ${mech2} + ${mech3}',
          de: '${mech1} => ${mech2} + ${mech3}',
          fr: '${mech1} => ${mech2} + ${mech3}',
          cn: '${mech1} => ${mech2} + ${mech3}',
          ko: '${mech1} => ${mech2} + ${mech3}',
        },
        laserThenNoDebuff: {
          en: '${mech1} => ${mech2}',
          de: '${mech1} => ${mech2}',
          fr: '${mech1} => ${mech2}',
          cn: '${mech1} => ${mech2}',
          ko: '${mech1} => ${mech2}',
        },
        noDebuff: Outputs.stackMarker,
        stack: Outputs.stackMarker,
        spread: Outputs.spread,
        bomb: {
          en: 'Stillness',
          de: 'Stillstehen',
          fr: 'Immobilité',
          cn: '停停停',
          ko: '정지',
        },
        fakeBomb: {
          en: 'Motion',
          de: 'Bewegen',
          fr: 'Mouvement',
          cn: '动动动',
          ko: '움직이기',
        },
      },
    },
    {
      id: 'DMU P4 Short Debuffs',
      // Once hit by C394 White Antilight or C395 Black Antilight, it is safe to move
      type: 'Ability',
      netRegex: { id: ['C394', 'C395'], source: 'Neo Exdeath', capture: false },
      suppressSeconds: 99999,
      alertText: (data, _matches, output) => {
        const is1stTrue = data.areFirstDebuffsTrue;
        const is2ndTrue = data.areThirdDebuffsTrue;
        const isFirstShort = data.isFirstDebuffShort;
        if (is1stTrue === undefined || is2ndTrue === undefined || isFirstShort === undefined)
          return;
        const isShortTrue = isFirstShort ? is1stTrue : is2ndTrue;

        const hasFork = data.shortForkedPlayers.includes(data.me);
        const hasCompressed = data.shortCompressedPlayers.includes(data.me);
        const hasFirstBomb = data.firstShortBombPlayers.includes(data.me);
        const hasSecondBomb = data.secondShortBombPlayers.includes(data.me);
        const isBombTrue = hasFirstBomb ? is1stTrue : is2ndTrue;

        const hasSpread = (hasFork && isShortTrue) || (hasCompressed && !isShortTrue);
        const hasStack = (hasFork && !isShortTrue) || (hasCompressed && isShortTrue);
        const hasBomb = hasFirstBomb || hasSecondBomb;

        // Handle 2 Mechs
        if (hasSpread && hasBomb)
          return output.forkBomb!({
            mech1: output.spread!(),
            mech2: isBombTrue ? output.bomb!() : output.fakeBomb!(),
          });
        if (hasStack && hasBomb)
          return output.compressedBomb!({
            mech1: output.stack!(),
            mech2: isBombTrue ? output.bomb!() : output.fakeBomb!(),
          });
        if (hasSpread)
          return output.spread!();
        if (hasStack)
          return output.stack!();
        if (hasBomb)
          return output.bombStack!({
            mech1: isBombTrue ? output.bomb!() : output.fakeBomb!(),
            mech2: output.stack!(),
          });
        // Has either nothing or long debuffs
        return output.noDebuff!();
      },
      outputStrings: {
        you: {
          en: 'YOU',
          de: 'DIR',
          fr: 'VOUS',
          cn: '你，',
          ko: '나',
        },
        bombStack: {
          en: '${mech1} + ${mech2}',
          de: '${mech1} + ${mech2}',
          fr: '${mech1} + ${mech2}',
          cn: '${mech1} + ${mech2}',
          ko: '${mech1} + ${mech2}',
        },
        forkBomb: {
          en: '${mech1} + ${mech2}',
          de: '${mech1} + ${mech2}',
          fr: '${mech1} + ${mech2}',
          cn: '${mech1} + ${mech2}',
          ko: '${mech1} + ${mech2}',
        },
        compressedBomb: {
          en: '${mech1} + ${mech2}',
          de: '${mech1} + ${mech2}',
          fr: '${mech1} + ${mech2}',
          cn: '${mech1} + ${mech2}',
          ko: '${mech1} + ${mech2}',
        },
        noDebuff: Outputs.stackMarker,
        stack: Outputs.stackMarker,
        spread: Outputs.spread,
        bomb: {
          en: 'Stillness',
          de: 'Stillstehen',
          fr: 'Immobilité',
          cn: '停停停',
          ko: '정지',
        },
        fakeBomb: {
          en: 'Motion',
          de: 'Bewegen',
          fr: 'Mouvement',
          cn: '动动动',
          ko: '움직이기',
        },
      },
    },
    {
      id: 'DMU P4 Acceleration Bomb Reminder',
      // Shorts are 51 (First), 36 (Second)
      // Longs are 76 (First), 61 (Second)
      type: 'GainsEffect',
      netRegex: { effectId: '15AA', capture: true },
      condition: Conditions.targetIsYou(),
      delaySeconds: (_data, matches) => parseFloat(matches.duration) - 3,
      durationSeconds: 3,
      alertText: (data, matches, output) => {
        const duration = parseFloat(matches.duration);
        const isFirstDebuff = duration > 75 || (duration < 52 && duration > 50);
        const isTrue = isFirstDebuff
          ? data.areFirstDebuffsTrue
          : data.areThirdDebuffsTrue;
        return isTrue ? output.stopEverything!() : output.keepMoving!();
      },
      outputStrings: {
        keepMoving: {
          en: 'Keep Moving',
          de: 'weiter bewegen',
          fr: 'Continuez à bouger',
          ja: '最後は動く',
          cn: '后行动',
          ko: '계속 움직이기',
          tc: '後行動',
        },
        stopEverything: {
          en: 'Stop Everything',
          de: 'Alles stoppen',
          fr: 'Arrêtez tout',
          ja: '最後は止まる',
          cn: '后静止',
          ko: '완전히 멈추기',
          tc: '後靜止',
        },
      },
    },
    {
      id: 'DMU P4 Cursed Shriek (Early)',
      // This may be more important for those that have it to get into position
      // Using the debuff as a timer as player deaths would cause early trigger
      type: 'GainsEffect',
      netRegex: { effectId: '15A7', capture: true },
      delaySeconds: (_data, matches) => {
        return parseFloat(matches.duration) < 61 ? 51.1 : 61.1;
      },
      suppressSeconds: 1,
      infoText: (data, matches, output) => {
        const isShortDebuffs = parseFloat(matches.duration) < 61;
        const isTrue = isShortDebuffs ? data.areFirstDebuffsTrue : data.areThirdDebuffsTrue;
        if (isTrue === undefined)
          return;

        const shriekPlayers = isShortDebuffs ? data.shortShriekPlayers : data.longShriekPlayers;
        const players = shriekPlayers.map(
          (player) => {
            if (player === data.me)
              return output.you!();
            return data.party.member(player);
          },
        );
        const msg = players?.join(', ');

        // Seperate configurable output if you have it
        if (shriekPlayers.includes(data.me)) {
          return isTrue
            ? output.gazeOnYou!({ players: msg })
            : output.fakeGazeOnYou!({ players: msg });
        }
        return isTrue
          ? output.gazeOnPlayers!({ players: msg })
          : output.fakeGazeOnPlayers!({ players: msg });
      },
      outputStrings: {
        you: {
          en: 'YOU',
          de: 'DIR',
          fr: 'VOUS',
          cn: '你，',
          ko: '나',
        },
        fakeGazeOnPlayers: {
          en: 'Face ${players} (later)',
          de: '${players} anschauen (später)',
          fr: 'Faites face à ${players} (après)',
          cn: '面向 ${players} (稍后)',
          ko: '${players} 바라보기 (나중)',
        },
        gazeOnPlayers: {
          en: 'Look Away from ${players} (later)',
          de: 'Von ${players} wegschauen (später)',
          fr: 'Détournez le regard de ${players} (après)',
          cn: '背对 ${players} (稍后)',
          ko: '${players}에게서 뒤돌기 (나중)',
        },
        fakeGazeOnYou: {
          en: 'Face ${players} (later)',
          de: '${players} anschauen (später)',
          fr: 'Faites face à ${players} (après)',
          cn: '面向 ${players} (稍后)',
          ko: '${players} 바라보기 (나중)',
        },
        gazeOnYou: {
          en: 'Look Away from ${players} (later)',
          de: 'Von ${players} wegschauen (später)',
          fr: 'Détournez le regard de ${players} (après)',
          cn: '背对 ${players} (稍后)',
          ko: '${players}에게서 뒤돌기 (나중)',
        },
      },
    },
    {
      id: 'DMU P4 Mana Charge Collect',
      // 5CD Thunder Charged: Store the value of isThunderTrue for later
      // 5CC Blizzard Charged: Store the value of isIceTrue for later
      type: 'GainsEffect',
      netRegex: { effectId: ['5CD', '5CC'], capture: true },
      delaySeconds: 0.1, // Delay for headmarker collect
      run: (data, matches) => {
        if (matches.effectId === '5CD')
          data.isThunderChargedTrue = data.isThunderTrue;
        else
          data.isBlizzardChargedTrue = data.isIceTrue;
      },
    },
    {
      id: 'DMU P4 Thrumming Thunder III',
      // BAA4 Mana Charge signifies that the true/fake will be stored for later
      // Indicated with boss buff 5CA Mana Charged and 5CD Thunder Charged
      type: 'StartsUsing',
      netRegex: { id: 'C5DE', source: 'Kefka', capture: false },
      condition: (data) => data.isThunderTrue !== undefined,
      infoText: (data, _matches, output) => {
        return data.isThunderTrue ? output.trueThunder!() : output.fakeThunder!();
      },
      outputStrings: mysteryMagicThunderOutputStrings,
    },
    {
      id: 'DMU P4 First Cursed Shriek',
      type: 'GainsEffect',
      netRegex: { effectId: '15A7', capture: true },
      condition: (_data, matches) => parseFloat(matches.duration) < 61,
      delaySeconds: (_data, matches) => parseFloat(matches.duration) - 3,
      durationSeconds: 3,
      suppressSeconds: 99999,
      alertText: (data, _matches, output) => {
        const is1stTrue = data.areFirstDebuffsTrue;
        if (is1stTrue === undefined)
          return;

        const shriekPlayers = data.shortShriekPlayers;
        const players = shriekPlayers.map(
          (player) => {
            if (player === data.me)
              return output.you!();
            return data.party.member(player);
          },
        );
        const msg = players?.join(', ');

        if (shriekPlayers.includes(data.me))
          return is1stTrue
            ? output.gazeOnPlayersYou!({ players: msg })
            : output.fakeGazeOnPlayersYou!({ players: msg });
        return is1stTrue
          ? output.gazeOnPlayers!({ players: msg })
          : output.fakeGazeOnPlayers!({ players: msg });
      },
      outputStrings: {
        you: {
          en: 'YOU',
          de: 'DIR',
          fr: 'VOUS',
          cn: '你，',
          ko: '나',
        },
        fakeGazeOnPlayers: {
          en: 'Face ${players}',
          de: '${players} anschauen',
          fr: 'Faites face à ${players}',
          cn: '面向 ${players}',
          ko: '${players} 바라보기',
        },
        gazeOnPlayers: {
          en: 'Look Away from ${players}',
          de: 'Von ${players} wegschauen',
          fr: 'Détournez le regard de ${players}',
          cn: '背对 ${players}',
          ko: '${players}에게서 뒤돌기',
        },
        fakeGazeOnPlayersYou: {
          en: 'Face ${players}',
          de: '${players} anschauen',
          fr: 'Faites face à ${players}',
          cn: '面向 ${players}',
          ko: '${players} 바라보기',
        },
        gazeOnPlayersYou: {
          en: 'Look Away from ${players}',
          de: 'Von ${players} wegschauen',
          fr: 'Détournez le regard de ${players}',
          cn: '背对 ${players}',
          ko: '${players}에게서 뒤돌기',
        },
      },
    },
    {
      id: 'DMU P4 Entropy',
      // Using the following as possible matches:
      // 15A7 Cursed Shriek x2 60s
      type: 'GainsEffect',
      netRegex: { effectId: '15A7', capture: true },
      condition: (_data, matches) => parseFloat(matches.duration) < 61,
      delaySeconds: (_data, matches) => parseFloat(matches.duration),
      durationSeconds: 6.9, // Time until Stray Flames
      suppressSeconds: 99999,
      alertText: (data, _matches, output) => {
        const isEntropyTrue = data.isEntropyTrue;
        if (isEntropyTrue === undefined)
          return;

        return isEntropyTrue ? output.puddles!() : output.donuts!();
      },
      outputStrings: {
        donuts: {
          en: 'Stack for Donuts',
          de: 'Für Donuts sammeln',
          fr: 'Packez-vous pour les donuts',
          cn: '集合放月环',
          ko: '모여서 도넛장판 피하기',
          tc: '集合放月環',
        },
        puddles: Outputs.baitPuddles,
      },
    },
    {
      id: 'DMU P4 Ultima Upsurge',
      type: 'StartsUsing',
      netRegex: { id: 'C24A', source: 'Kefka', capture: false },
      condition: (data) => data.phase === 'p4',
      durationSeconds: (data) => {
        return (data.isEntropyTrue || data.isEntropyTrue === undefined)
          ? 5
          : 7; // Time until Donuts
      },
      infoText: (data, _matches, output) => {
        const bigAoe = output.bigAoe!();
        if (data.isEntropyTrue || data.isEntropyTrue === undefined)
          return bigAoe; // Player needs to move within 2.6s, TTS would be too long
        const is1stTrue = data.areFirstDebuffsTrue;
        const is2ndTrue = data.areThirdDebuffsTrue;
        const isFirstShort = data.isFirstDebuffShort;
        if (is1stTrue === undefined || is2ndTrue === undefined || isFirstShort === undefined)
          return bigAoe;
        const isLongTrue = isFirstShort ? is2ndTrue : is1stTrue;

        const hasFork = data.longForkedPlayers.includes(data.me);
        const hasCompressed = data.longCompressedPlayers.includes(data.me);
        const hasFirstBomb = data.firstLongBombPlayers.includes(data.me);
        const hasSecondBomb = data.secondLongBombPlayers.includes(data.me);
        const isBombTrue = hasFirstBomb ? is1stTrue : is2ndTrue;

        const hasSpread = (hasFork && isLongTrue) || (hasCompressed && !isLongTrue);
        const hasStack = (hasFork && !isLongTrue) || (hasCompressed && isLongTrue);
        const hasBomb = hasFirstBomb || hasSecondBomb;

        // Handle 2 Mechs
        let mechs = output.noDebuff!(); // Has nothing
        if (hasSpread && hasBomb)
          mechs = output.forkBomb!({
            mech1: output.spread!(),
            mech2: isBombTrue ? output.bomb!() : output.fakeBomb!(),
          });
        else if (hasStack && hasBomb)
          mechs = output.compressedBomb!({
            mech1: output.stack!(),
            mech2: isBombTrue ? output.bomb!() : output.fakeBomb!(),
          });
        else if (hasSpread)
          mechs = output.spread!();
        else if (hasStack)
          mechs = output.stack!();
        else if (hasBomb)
          mechs = output.bombStack!({
            mech1: isBombTrue ? output.bomb!() : output.fakeBomb!(),
            mech2: output.stack!(),
          });

        return output.aoeThenMech!({
          aoe: bigAoe,
          mech: mechs,
        });
      },
      outputStrings: {
        bigAoe: Outputs.bigAoe,
        you: {
          en: 'YOU',
          de: 'DIR',
          fr: 'VOUS',
          cn: '你',
          ko: '나',
        },
        bombStack: {
          en: '${mech1} + ${mech2}',
          de: '${mech1} + ${mech2}',
          fr: '${mech1} + ${mech2}',
          cn: '${mech1} + ${mech2}',
          ko: '${mech1} + ${mech2}',
        },
        forkBomb: {
          en: '${mech1} + ${mech2}',
          de: '${mech1} + ${mech2}',
          fr: '${mech1} + ${mech2}',
          cn: '${mech1} + ${mech2}',
          ko: '${mech1} + ${mech2}',
        },
        compressedBomb: {
          en: '${mech1} + ${mech2}',
          de: '${mech1} + ${mech2}',
          fr: '${mech1} + ${mech2}',
          cn: '${mech1} + ${mech2}',
          ko: '${mech1} + ${mech2}',
        },
        noDebuff: Outputs.stackMarker,
        stack: Outputs.stackMarker,
        spread: Outputs.spread,
        bomb: {
          en: 'Stillness',
          de: 'Stillstehen',
          fr: 'Immobilité',
          cn: '停停停',
          ko: '정지',
        },
        fakeBomb: {
          en: 'Motion',
          de: 'Bewegen',
          fr: 'Mouvement',
          cn: '动动动',
          ko: '움직이기',
        },
        aoeThenMech: {
          en: '${aoe} => ${mech}',
          de: '${aoe} => ${mech}',
          fr: '${aoe} => ${mech}',
          cn: '${aoe} => ${mech}',
          ko: '${aoe} => ${mech}',
        },
      },
    },
    {
      id: 'DMU P4 Stray Flames and Long Debuffs',
      // BB22 Stray Flames: Puddles have been baited, these will be going off next
      // BB23 Fake Stray Flames: Wait until Donuts happen
      // These have a 4.7s castTime, using GainsEffect from 15AB Entropy to prevent early triggers
      // 15A8 Forked Lightning x2 76s
      // 15A9 Compressed Water x2 76s
      // 15AA Acceleration Bomb (2 Long 76s)
      type: 'GainsEffect',
      netRegex: { effectId: '15AB', capture: true },
      delaySeconds: (data, matches) => {
        const duration = parseFloat(matches.duration);
        return (data.isEntropyTrue || data.isEntropyTrue === undefined)
          ? duration
          : duration + 4.7;
      },
      durationSeconds: (data) => {
        // Time until 15A8, 15A9, 15AA debuffs expire
        return (data.isEntropyTrue || data.isEntropyTrue === undefined) ? 9.1 : 4.4;
      },
      suppressSeconds: 99999,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = {
          you: {
            en: 'YOU',
            de: 'DIR',
            fr: 'VOUS',
            cn: '你，',
            ko: '나',
          },
          bombStack: {
            en: '${mech1} + ${mech2}',
            de: '${mech1} + ${mech2}',
            fr: '${mech1} + ${mech2}',
            cn: '${mech1} + ${mech2}',
            ko: '${mech1} + ${mech2}',
          },
          forkBomb: {
            en: '${mech1} + ${mech2}',
            de: '${mech1} + ${mech2}',
            fr: '${mech1} + ${mech2}',
            cn: '${mech1} + ${mech2}',
            ko: '${mech1} + ${mech2}',
          },
          compressedBomb: {
            en: '${mech1} + ${mech2}',
            de: '${mech1} + ${mech2}',
            fr: '${mech1} + ${mech2}',
            cn: '${mech1} + ${mech2}',
            ko: '${mech1} + ${mech2}',
          },
          noDebuff: Outputs.stackMarker,
          stack: Outputs.stackMarker,
          spread: Outputs.spread,
          bomb: {
            en: 'Stillness',
            de: 'Stillstehen',
            fr: 'Immobilité',
            cn: '停停停',
            ko: '정지',
          },
          fakeBomb: {
            en: 'Motion',
            de: 'Bewegen',
            fr: 'Mouvement',
            cn: '动动动',
            ko: '움직이기',
          },
        };

        const is1stTrue = data.areFirstDebuffsTrue;
        const is2ndTrue = data.areThirdDebuffsTrue;
        const isFirstShort = data.isFirstDebuffShort;
        if (is1stTrue === undefined || is2ndTrue === undefined || isFirstShort === undefined)
          return;
        const isLongTrue = isFirstShort ? is2ndTrue : is1stTrue;

        // Drop severity if fail to get true/false for Entropy as we default to end of debuffs
        const severity = data.isEntropyTrue === undefined ? 'infoText' : 'alertText';

        const hasFork = data.longForkedPlayers.includes(data.me);
        const hasCompressed = data.longCompressedPlayers.includes(data.me);
        const hasFirstBomb = data.firstLongBombPlayers.includes(data.me);
        const hasSecondBomb = data.secondLongBombPlayers.includes(data.me);
        const isBombTrue = hasFirstBomb ? is1stTrue : is2ndTrue;

        const hasSpread = (hasFork && isLongTrue) || (hasCompressed && !isLongTrue);
        const hasStack = (hasFork && !isLongTrue) || (hasCompressed && isLongTrue);
        const hasBomb = hasFirstBomb || hasSecondBomb;

        // Handle 2 Mechs
        if (hasSpread && hasBomb)
          return {
            [severity]: output.forkBomb!({
              mech1: output.spread!(),
              mech2: isBombTrue ? output.bomb!() : output.fakeBomb!(),
            }),
          };
        if (hasStack && hasBomb)
          return {
            [severity]: output.compressedBomb!({
              mech1: output.stack!(),
              mech2: isBombTrue ? output.bomb!() : output.fakeBomb!(),
            }),
          };
        if (hasSpread)
          return { [severity]: output.spread!() };
        if (hasStack)
          return { [severity]: output.stack!() };
        if (hasBomb)
          return {
            [severity]: output.bombStack!({
              mech1: isBombTrue ? output.bomb!() : output.fakeBomb!(),
              mech2: output.stack!(),
            }),
          };
        // Has nothing
        return { [severity]: output.noDebuff!() };
      },
    },
    {
      id: 'DMU P4 Blizzard III Blowout',
      // BAA4 Mana Charge signifies that the true/fake will be stored for later
      // Indicated with boss buff 5CA Mana Charged and 5CC Blizzard Charged
      type: 'StartsUsing',
      netRegex: { id: 'BA95', source: 'Kefka', capture: false },
      // Prevent triggering on earlier P1 or P4 triggers
      condition: (data) => (data.grandCrossCount === 3 && data.isIceTrue !== undefined),
      infoText: (data, _matches, output) => {
        return data.isIceTrue ? output.trueIce!() : output.fakeIce!();
      },
      outputStrings: mysteryMagicIceOutputStrings,
    },
    {
      id: 'DMU P4 Second Cursed Shriek',
      type: 'GainsEffect',
      netRegex: { effectId: '15A7', capture: true },
      condition: (_data, matches) => parseFloat(matches.duration) > 68,
      delaySeconds: (_data, matches) => parseFloat(matches.duration) - 3,
      durationSeconds: 3,
      suppressSeconds: 99999,
      alertText: (data, _matches, output) => {
        const is2ndTrue = data.areThirdDebuffsTrue;
        if (is2ndTrue === undefined)
          return;

        const shriekPlayers = data.longShriekPlayers;
        const players = shriekPlayers.map(
          (player) => {
            if (player === data.me)
              return output.you!();
            return data.party.member(player);
          },
        );
        const msg = players?.join(', ');

        if (shriekPlayers.includes(data.me))
          return is2ndTrue
            ? output.gazeOnPlayersYou!({ players: msg })
            : output.fakeGazeOnPlayersYou!({ players: msg });
        return is2ndTrue
          ? output.gazeOnPlayers!({ players: msg })
          : output.fakeGazeOnPlayers!({ players: msg });
      },
      outputStrings: {
        you: {
          en: 'YOU',
          de: 'DIR',
          fr: 'VOUS',
          cn: '你，',
          ko: '나',
        },
        fakeGazeOnPlayers: {
          en: 'Face ${players}',
          de: '${players} anschauen',
          fr: 'Faites face à ${players}',
          cn: '面向 ${players}',
          ko: '${players} 바라보기',
        },
        gazeOnPlayers: {
          en: 'Look Away from ${players}',
          de: 'Von ${players} wegschauen',
          fr: 'Détournez le regard de ${players}',
          cn: '背对 ${players}',
          ko: '${players}에게서 뒤돌기',
        },
        fakeGazeOnPlayersYou: {
          en: 'Face ${players}',
          de: '${players} anschauen',
          fr: 'Faites face à ${players}',
          cn: '面向 ${players}',
          ko: '${players} 바라보기',
        },
        gazeOnPlayersYou: {
          en: 'Look Away from ${players}',
          de: 'Von ${players} wegschauen',
          fr: 'Détournez le regard de ${players}',
          cn: '背对 ${players}',
          ko: '${players}에게서 뒤돌기',
        },
      },
    },
    {
      id: 'DMU P4 Dynamic Fluid',
      // Using the following as possible matches:
      // 15A7 Cursed Shriek x2 69s
      type: 'GainsEffect',
      netRegex: { effectId: '15A7', capture: true },
      condition: (_data, matches) => parseFloat(matches.duration) > 68,
      delaySeconds: (_data, matches) => parseFloat(matches.duration),
      durationSeconds: 6.9, // Time until Stray Spray
      suppressSeconds: 99999,
      alertText: (data, _matches, output) => {
        const isFluidTrue = data.isFluidTrue;
        if (isFluidTrue === undefined)
          return;

        return isFluidTrue ? output.donuts!() : output.puddles!();
      },
      outputStrings: {
        donuts: {
          en: 'Stack for Donuts',
          de: 'Für Donuts sammeln',
          fr: 'Packez-vous pour les donuts',
          cn: '集合放月环',
          ko: '모여서 도넛장판 피하기',
          tc: '集合放月環',
        },
        puddles: Outputs.baitPuddles,
      },
    },
    {
      id: 'DMU P4 Mana Release',
      // 5CA Mana Charged falls off ~5.4s prior to startsUsing
      // 5CD Thunder Charged and 5CC Blizzard Charged fall off after subsequent
      // Thrumming Thunder III and Blizzard III Blowout startsUsing
      // This will need to be done while stacking donuts if Dynamic Fluid is true
      // 6.7s castTime, but there is additional ~0.382 delay until tells
      type: 'StartsUsing',
      netRegex: { id: 'BAA5', source: 'Kefka', capture: true },
      condition: (data) => {
        return data.isIceTrue !== undefined && data.isThunderTrue !== undefined;
      },
      delaySeconds: (_data, matches) => parseFloat(matches.castTime) + 0.3,
      infoText: (data, _matches, output) => {
        const isThunderCharged = data.isThunderChargedTrue;
        const isBlizzardCharged = data.isBlizzardChargedTrue;
        const isFluidTrue = data.isFluidTrue;
        const trueThunder = (isThunderCharged && data.isThunderTrue) ||
          (!isThunderCharged && !data.isThunderTrue);
        const trueIce = (isBlizzardCharged && data.isIceTrue) ||
          (!isBlizzardCharged && !data.isIceTrue);

        if (trueThunder) {
          const tells = trueIce
            ? output.trueIceTrueThunder!()
            : output.fakeIceTrueThunder!();
          return isFluidTrue
            ? output.tellsDonut!({
              tells: tells,
              donut: output.inDonut!(),
            })
            : tells;
        }
        const tells = trueIce
          ? output.trueIceFakeThunder!()
          : output.fakeIceFakeThunder!();
        return isFluidTrue
          ? output.tellsDonut!({
            tells: tells,
            donut: output.inDonut!(),
          })
          : tells;
      },
      outputStrings: {
        ...mysteryMagicIceThunderOutputStrings,
        inDonut: {
          en: 'In Donut',
          de: 'In den Donut',
          fr: 'Dans le donut',
          cn: '月环内',
          ko: '도넛 안으로',
        },
        tellsDonut: {
          en: '${tells} + ${donut}',
          de: '${tells} + ${donut}',
          fr: '${tells} + ${donut}',
          cn: '${tells} + ${donut}',
          ko: '${tells} + ${donut}',
        },
      },
    },
    {
      id: 'DMU P4 Fake Stray Spray',
      // Puddles have been baited, need to move away
      // Using GainsEffect of 15AC Dynamic Fluid prevents early trigger
      type: 'GainsEffect',
      netRegex: { effectId: '15AC', capture: true },
      condition: (data) => !data.isFluidTrue,
      delaySeconds: (_data, matches) => parseFloat(matches.duration),
      suppressSeconds: 99999,
      response: Responses.moveAway('alert'),
    },
    {
      id: 'DMU P5 Ultima Upsurge',
      type: 'StartsUsing',
      netRegex: { id: 'C24A', source: 'Kefka', capture: false },
      condition: (data) => data.phase === 'p5',
      response: Responses.bigAoe(),
    },
    {
      id: 'DMU P5 Ultima Repeater',
      // 3.7s castTime, followed by 1.1s until first Hit
      // Hits are 0.7s apart
      type: 'StartsUsing',
      netRegex: { id: 'BB40', source: 'Kefka', capture: false },
      durationSeconds: 7,
      infoText: (data, _matches, output) => {
        return output.mechThenMech!({
          mech1: output.aoe4!(),
          mech2: data.orchestraCount === 0
            ? output.roleStacks3!()
            : output.roleStacks2!(),
        });
      },
      outputStrings: {
        aoe4: {
          en: 'AoE x4',
        },
        roleStacks2: {
          en: 'Role Stacks x2',
        },
        roleStacks3: {
          en: 'Role Stacks x3',
        },
        mechThenMech: {
          en: '${mech1} => ${mech2}',
        },
      },
    },
    {
      id: 'DMU P5 Ultima Repeater Count',
      type: 'Ability',
      netRegex: { id: 'BB41', source: 'Kefka', capture: false },
      suppressSeconds: 0.6,
      run: (data) => data.repeaterCount = data.repeaterCount + 1,
    },
    {
      id: 'DMU P5 Fell Forces',
      // BB41 Ultima Repeater
      // BB56 Chaotic Holy
      type: 'Ability',
      netRegex: { id: ['BB41', 'BB56'], source: 'Kefka', capture: false },
      condition: (data) => data.repeaterCount === 4 || data.repeaterCount === 8,
      durationSeconds: (data) => {
        // Time from last BB41 Ultima Repeater/BB56 Chaotic Holy to C652 Fell Forces
        const repeaterCount = data.repeaterCount;
        const orchestraCount = data.orchestraCount;
        if (orchestraCount === 0) {
          return 8.3;
        }
        if (orchestraCount === 1 && repeaterCount === 4) {
          return 7.1;
        }
        if (orchestraCount === 1 && repeaterCount === 4) {
          return 5.2;
        }
        return 10.2;
      },
      suppressSeconds: 1,
      alertText: (data, _matches, output) => {
        // 3 Hits => 2 Hits => 2 Hits => 3 Hits
        return data.orchestraCount === 1
          ? output.roleStacks2!()
          : output.roleStacks3!();
      },
      outputStrings: {
        roleStacks2: {
          en: 'Role Stacks x2',
        },
        roleStacks3: {
          en: 'Role Stacks x3',
        },
      },
    },
    {
      id: 'DMU P5 Flood Start (Early)',
      // Data for rotation not yet known, but we can quickly call a starting location
      // Calls the intercard, next trigger calls nearest cardinal to go to based on rotation
      type: 'StartsUsing',
      netRegex: { id: 'C183', capture: true },
      delaySeconds: 0.1, // Delay for late set position updates
      durationSeconds: 1,
      suppressSeconds: 99999,
      infoText: (data, matches, output) => {
        const actor = data.actorPositions[matches.sourceId];
        if (actor === undefined)
          return;

        const x = actor.x;
        const y = actor.y;
        const isOuter = x < 96 || x > 104;
        const dirNum = Directions.xyTo4DirIntercardNum(x, y, centerX, centerY);
        const startDirNum = isOuter ? dirNum : (dirNum + 2) % 4;
        const startDir = Directions.outputFromIntercardNum(startDirNum);

        return output[startDir]!();
      },
      outputStrings: Directions.outputStringsIntercardDir,
    },
    {
      id: 'DMU P5 Flood',
      // Source and data on this can be inaccurate for StartsUsing and StartsUsingExtra
      // Invisible actors spawn at the center of the line and their heading
      // is the direction that the flood is
      // There are two at a time, one on outter and one inner
      // Clockwise Example:
      // (89.39, 89.39) NW Outer, (103.54, 103.54) SE Inner, Facing SW (-0.785)
      // (110.61, 89.39) NE Outer, (96.46, 103.54) SW Inner, Facing SE (0.785)
      // (110.61, 110.61) SE Outer, (96.46, 96.46) NW inner, Facing SW (-0.785)
      // (89.39, 110.61) SW Outer, (103.54, 96.46) NE Inner, Facing SE (0.785)
      // Clockwise Example 2:
      // (110.61, 89.39) NE Outer, (96.46, 103.54) SW Inner, Facing SE (0.785)
      // (110.61, 110.61) SE Outer, (96.46, 96.46) NW inner, Facing SW (-0.785)
      // (89.39, 110.61) SW Outer, (103.54, 96.46) NE Inner, Facing SE (0.785)
      // (89.39, 89.39) NW Outer, (103.54, 103.54) SE Inner, Facing SW (-0.785)
      // Counterclockwise Example:
      // (110.61, 89.39) NE Outer, (96.46, 103.54) SW Inner, Facing SE (0.785)
      // (89.39, 89.39) NW Outer, (103.54, 103.54) SE Inner, Facing SW (-0.785)
      // (89.39, 110.61) SW Outer, (103.54, 96.46) NE Inner, Facing SE (0.785)
      // (110.61, 110.61) SE Outer, (96.46, 96.46) NW inner, Facing SW (-0.785)
      // Counterclockwise Example 2:
      // (89.39, 89.39) NW Outer, (103.54, 103.54) SE Inner, Facing SW (-0.785)
      // (89.39, 110.61) SW Outer, (103.54, 96.46) NE Inner, Facing SE (0.785)
      // (110.61, 110.61) SE Outer, (96.46, 96.46) NW Inner, Facing SW (-0.785)
      // (110.61, 89.39) NE Outer, (96.46, 103.54) SW Inner, Facing SE (0.785)
      // With the x,y we can know the starting and ending positions
      // Need to know first and second outer or inner to be able to get CW/CCW
      type: 'StartsUsing',
      netRegex: { id: 'C183', capture: true },
      condition: (data) => data.floodRotation === undefined,
      delaySeconds: 0.1, // Delay for late set position updates
      durationSeconds: 7.9, // Last C269 Flood
      infoText: (data, matches, output) => {
        const actor = data.actorPositions[matches.sourceId];
        if (actor === undefined)
          return;

        const x2 = actor.x;
        const y2 = actor.y;
        const isOuter = x2 < 96 || x2 > 104;
        if (!isOuter)
          return; // Skip inner ones

        // Get rotation of first and second Flood
        const x1 = data.firstFlood[0];
        const y1 = data.firstFlood[1];
        if (x1 === undefined || y1 === undefined) {
          data.firstFlood = [x2, y2];
          return;
        }

        // Translate coords relative to center
        const ax = x1 - centerX;
        const ay = y1 - centerY;
        const bx = x2 - centerX;
        const by = y2 - centerY;

        // Calculate Determinant to determine if second flood is clockwise or counterclock
        data.floodRotation = ax * by - ay * bx;
        const isClockwise = data.floodRotation > 0;

        // Update to more accurate start position nearest second Flood
        const startDirNum = Directions.xyTo8DirNum(x1, y1, centerX, centerY);
        const startCardDirNum = isClockwise ? (startDirNum + 1) % 8 : (startDirNum + 7) % 8;
        const startDir = Directions.outputFromCardinalNum(startCardDirNum / 2);

        return output.mechPlusMech!({
          mech1: output.stack!(),
          mech2: output.floodDirClock!({
            dir: output[startDir]!(),
            clock: isClockwise ? output.leftClockwise!() : output.rightCounterclockwise!(),
          }),
        });
      },
      outputStrings: {
        ...Directions.outputStringsCardinalDir,
        leftClockwise: {
          en: 'Left (CW)',
          de: 'Links (im Uhrzeigersinn)',
          fr: 'Gauche (horaire)',
          ja: '時計回り',
          cn: '左左左 (顺时针)',
          ko: '왼쪽 (시계방향)',
          tc: '左左左 (順時針)',
        },
        rightCounterclockwise: {
          en: 'Right (CCW)',
          de: 'Rechts (gegen Uhrzeigersinn)',
          fr: 'Droite (Anti-horaire)',
          ja: '反時計回り',
          cn: '右右右 (逆时针)',
          ko: '오른쪽 (반시계방향)',
          tc: '右右右 (逆時針)',
        },
        floodDirClock: {
          en: '${dir} => ${clock}',
        },
        stack: Outputs.stackMarker,
        mechPlusMech: {
          en: '${mech1} + ${mech2}',
        },
      },
    },
    {
      id: 'DMU P5 Maddening Orchestra',
      // This may want to be more based on where Fell Forces role stacks will be
      // Tanks may also want to be near each other for the subsequent sharedTankbuster
      type: 'StartsUsing',
      netRegex: { id: 'BB50', source: 'Kefka', capture: false },
      infoText: (data, _matches, output) => {
        if (data.role !== 'dps')
          return output.mechThenMech!({
            mech1: output.clockSpots!(),
            mech2: output.sharedTankbuster!(),
          });
        return output.clockSpots!();
      },
      outputStrings: {
        clockSpots: {
          en: 'Clock spots',
          de: 'Himmelsrichtungen',
          ja: '八方向',
          cn: '八方',
          ko: '8방향',
          tc: '八方',
        },
        sharedTankbuster: Outputs.sharedTankbuster,
        mechThenMech: {
          en: '${mech1} => ${mech2}',
        },
      },
    },
    {
      id: 'DMU P5 Maddening Orchestra Count',
      type: 'Ability',
      netRegex: { id: 'BB50', source: 'Kefka', capture: false },
      run: (data) => {
        data.orchestraCount = data.orchestraCount + 1;

        // These will need to be reset prior to 2nd orchestra
        if (data.orchestraCount === 2) {
          data.hitByHoly = false;
          data.hitByFlare = false;
          delete data.mySurprise;
        }
      },
    },
    {
      id: 'DMU P5 Holy/Flare Collect',
      // BB54 Holy First set is random, rest are on nearest players to boss
      // BB52 Flare should only go on tanks (two highest aggro)
      // Capture BB52 Flare targets to filter later Holy call
      type: 'Ability',
      netRegex: { id: ['BB54', 'BB52'], source: 'Kefka', capture: true },
      condition: Conditions.targetIsYou(),
      run: (data, matches) => {
        if (matches.id === 'BB54')
          data.hitByHoly = true;
        else
          data.hitByFlare = true;
      },
    },
    {
      id: 'DMU P5 Holy',
      // First set is random, rest are on nearest players to boss
      type: 'Ability',
      netRegex: { id: 'BB54', source: 'Kefka', capture: false },
      delaySeconds: 0.1, // Delay for first BB54 Holy/BB52 Flare hits
      suppressSeconds: 6, // Don't output for the second Holy in orchestra
      alertText: (data, _matches, output) => {
        // Players hit by Flare will be either dead or get 14E6 Suprise Flare/14E7 Surprise Holy
        if (data.hitByFlare)
          return;
        const nearFar = data.hitByHoly ? output.beFar!() : output.beNear!();
        if (data.role !== 'dps')
          return output.mechPlusMech!({
            mech1: nearFar,
            mech2: output.sharedTankbuster!(),
          });
        return nearFar;
      },
      outputStrings: {
        beFar: {
          en: 'Be Far',
          de: 'Sei Fern',
          cn: '站远',
          ko: '멀리 있기',
        },
        beNear: {
          en: 'Be Near',
          de: 'Sei Nahe',
          cn: '站近',
          ko: '가까이 있기',
        },
        sharedTankbuster: Outputs.sharedTankbuster,
        mechPlusMech: {
          en: '${mech1} + ${mech2}',
        },
      },
    },
    {
      id: 'DMU P5 Suprise Flare/Holy Collect',
      // 14E6 Suprise Flare
      // 14E7 Surpise Holy
      type: 'GainsEffect',
      netRegex: { effectId: ['14E6', '14E7'], capture: true },
      condition: Conditions.targetIsYou(),
      run: (data, matches) => data.mySurprise = matches.effectId === '14E6' ? 'flare' : 'holy',
    },
    {
      id: 'DMU P5 Suprise Flare/Holy',
      // 14E6 Suprise Flare
      // 14E7 Surpise Holy
      // Primary threat will get 1x Suprise Flare, Secondary threat will get 1x Suprise Holy
      // These are applied by BB52 Flare
      // Next BB53 Chaotic Flare sharedTankbuster occurs on the Surprise Flare target
      type: 'GainsEffect',
      netRegex: { effectId: ['14E6', '14E7'], capture: true },
      condition: Conditions.targetIsYou(),
      alertText: (_data, matches, output) => {
        return output.mechThenMech!({
          mech1: output.sharedTankbuster!(),
          mech2: matches.effectId === '14E6'
            ? output.flare!()
            : output.holy!(),
        });
      },
      outputStrings: {
        sharedTankbuster: Outputs.sharedTankbuster,
        flare: {
          en: 'Big AOE on YOU',
        },
        holy: {
          en: 'Small AOE on YOU',
        },
        mechThenMech: {
          en: '${mech1} => ${mech2}',
        },
      },
    },
    {
      id: 'DMU P5 Chaotic Holy/Flare Diffusion',
      // Trigger on BB53 Chaotic Flare
      // BB55 Flare Diffusion: Big tank buster AOE on the 14E6 Surprise Flare player
      // BB56 Chaotic Holy: Small tank buster AOE on the 14E7 Surprise Holy player
      type: 'Ability',
      netRegex: { id: 'BB53', source: 'Kefka', capture: false },
      suppressSeconds: 1,
      response: (data, _matches, output) => {
        // cactbot-builtin-response
        output.responseOutputStrings = {
          flare: {
            en: 'Big Tank Buster AOE on YOU',
          },
          holy: {
            en: 'Small Tank Buster AOE on YOU',
          },
          tankBusters: {
            en: 'Tank Busters',
            de: 'Tank busters',
            fr: 'Tank busters',
            ja: 'タンク強攻撃',
            cn: '坦克死刑',
            ko: '탱버',
            tc: '坦克死刑',
          },
        };
        const surprise = data.mySurprise;
        const severity = (surprise !== undefined || data.role === 'healer')
          ? 'alertText'
          : 'infoText';
        if (surprise === 'flare')
          return { [severity]: output.flare!() };
        if (surprise === 'holy')
          return { [severity]: output.holy!() };
        return { [severity]: output.tankBusters!() };
      },
    },
    {
      id: 'DMU P5 Celestriad Debuff Collect',
      // Celestriad will give 6 players random 20s debuffs
      // These tell us which towers players will need to take
      // Debuffed players cannot take towers for which they have resistance to
      // Initial non-debuff players always take tower of element with 2x towers
      // Towers require 2 people to soak
      // B56 Fire Resistance Down II
      // B57 Ice Resistance Down II
      // BB6 Lightning Resistance Down II, NOTE: This is also given by Exdeath's Thunder III in P3
      // We could tell who they are soaking tower with as well if requested
      type: 'GainsEffect',
      netRegex: { effectId: ['B56', 'B57', 'BB6'], capture: true },
      condition: (data, matches) => {
        return matches.target === data.me && data.phase === 'p5' && data.celestriadDebuffCollect;
      },
      run: (data, matches) => {
        const id = matches.effectId;
        const res = id === 'B56'
          ? 'fire'
          : id === 'B57'
          ? 'ice'
          : 'lightning';
        data.myInitialResistance = res;
      },
    },
    {
      id: 'DMU P5 Celestriad No Debuff Collect',
      // Stop collecting debuffs as we only need the initial debuffs to resolve
      type: 'GainsEffect',
      netRegex: { effectId: ['B56', 'B57', 'BB6'], capture: false },
      condition: (data) => data.phase === 'p5',
      delaySeconds: 0.1, // Delay for Collect
      suppressSeconds: 99999,
      run: (data) => data.celestriadDebuffCollect = false,
    },
    {
      id: 'DMU P5 Celestriad Tower Collect',
      // Towers have the following BNpcIDs:
      // Fire Tower => 1EC03E
      // Ice Tower => 1EC03F
      // Lightning Tower => 1EC040
      //
      // Towers spawn in a circular order element1 => element2 => element3
      // Element 1: NNE (103.42, 90.60), ENE (108.66, 95), E (109.85, 101.74)
      // Element 2: SE (106.43, 107.66), S (100, 110), SW (93.57, 107.66)
      // Element 3: W (90.15, 101.74), WNW (91.34, 95), NNW (96.58, 90.60)
      //
      // Towers spawn ~0.186s before debuffs applied
      //
      // 273 ActorControlExtra lines with |019D|10|20| show which four are activated
      // 273 ActorControlExtra lines with |019D|1|40| show which four are deactivated
      // At activation, 261 and 271 lines show 4 other actors change to their positions
      // These 4 other actors will cast BB43 Fire III/BB44 Blizzard III/BB45 Thunder III
      type: 'CombatantMemory',
      netRegex: {
        change: 'Add',
        pair: [{ key: 'BNpcID', value: ['1EC03E', '1EC03F', '1EC040'] }],
        capture: true,
      },
      run: (data, matches) => {
        const x = parseFloat(matches.pairPosX ?? '0');
        const y = parseFloat(matches.pairPosY ?? '0');
        const bnpcid = matches.pairBNpcID;

        // Store dirNum of tower for lookup later
        const dirNum = Directions.xyTo16DirNum(x, y, centerX, centerY);
        data.celestriadTowerToDirNum[matches.id] = dirNum;

        // Store type of tower for lookup later
        if (bnpcid === '1EC03E')
          data.celestriadDirNumToTower[dirNum] = 'fire';
        else if (bnpcid === '1EC03F')
          data.celestriadDirNumToTower[dirNum] = 'ice';
        else
          data.celestriadDirNumToTower[dirNum] = 'lightning';
      },
    },
    {
      id: 'DMU P5 Celestriad Tower + Debuffs',
      // For players that have a debuff, we can call their starting area
      // Additional wrapper outputString used in case player wants output based on debuff
      type: 'CombatantMemory',
      netRegex: {
        change: 'Add',
        pair: [{ key: 'BNpcID', value: ['1EC03E', '1EC03F', '1EC040'] }],
        capture: false,
      },
      condition: (data) => Object.keys(data.celestriadTowerToDirNum).length === 9,
      delaySeconds: 0.1, // Delay for debuff collect
      infoText: (data, _matches, output) => {
        const res = data.myInitialResistance;
        if (res === undefined)
          return output.twoTowerElement!();
        const isClockwise = data.triggerSetConfig.celestriad === 'clockwise';

        // Players with vulnerability need to first determine where the tower
        // matching their vulnerability is
        const towers = data.celestriadDirNumToTower;
        const elementOrder = [
          towers[1], // Element 1 starts at NNE, the middle tower is ENE
          towers[6], // Element 2 starts at SE, the middle tower is S
          towers[12], // Element 3 starts at W, the middle tower is WNW
        ];

        // Get index of element matching player's resistance down
        // As towers remain static we can resolve in circular order
        // Next element is based on config: clockwise, or counterclockwise (wrap-around)
        const idx = elementOrder.indexOf(res);
        const configIdx = isClockwise ? 1 : 2;
        const nextIdx = (idx + configIdx) % 3;
        const tower = elementOrder[nextIdx];

        // Central point of the three towers
        const dir = nextIdx === 0
          ? 'dirENE'
          : nextIdx === 1
          ? 'dirS'
          : 'dirWNW';

        if (tower === 'fire')
          return output[res]!({
            towers: output.fireTowerDir!({ dir: output[dir]!() }),
          });
        if (tower === 'ice')
          return output[res]!({
            towers: output.iceTowerDir!({ dir: output[dir]!() }),
          });
        if (tower === 'lightning')
          return output[res]!({
            towers: output.lightningTowerDir!({ dir: output[dir]!() }),
          });
      },
      outputStrings: {
        dirENE: Outputs.dirENE,
        dirS: Outputs.dirS,
        dirWNW: Outputs.dirWNW,
        fireTowerDir: {
          en: 'Fires are ${dir}',
        },
        iceTowerDir: {
          en: 'Ices are ${dir}',
        },
        lightningTowerDir: {
          en: 'Thunders are ${dir}',
        },
        fire: {
          en: '${towers}',
        },
        ice: {
          en: '${towers}',
        },
        lightning: {
          en: '${towers}',
        },
        twoTowerElement: {
          en: 'No Debuff', // Two Element Tower (later)
        },
      },
    },
    {
      id: 'DMU P5 Celestriad Towers',
      // 273 ActorControlExtra lines with |019D|10|20| show which four are activated
      // Occurs roughly 6.1s prior BB43 Fire III/BB44 Blizzard III/BB45 Thunder III tower Abilities
      type: 'ActorControlExtra',
      netRegex: { category: '019D', param1: '10', param2: '20', capture: true },
      preRun: (data, matches) => {
        const towerDirNum = data.celestriadTowerToDirNum[matches.id];
        if (towerDirNum === undefined)
          return;
        const towerType = data.celestriadDirNumToTower[towerDirNum];
        if (towerType === undefined)
          return;

        if (
          (data.celestriadFireTower.length + data.celestriadIceTower.length +
            data.celestriadLightningTower.length) === 4
        ) {
          // Reset for this run
          data.celestriadFireTower = [];
          data.celestriadIceTower = [];
          data.celestriadLightningTower = [];
          data.celestriadTowerSet = data.celestriadTowerSet + 1;
        }

        // Will be able to check length later for the double tower element
        if (towerType === 'fire')
          data.celestriadFireTower.push(towerDirNum);
        else if (towerType === 'ice')
          data.celestriadIceTower.push(towerDirNum);
        else
          data.celestriadLightningTower.push(towerDirNum);
      },
      durationSeconds: 6, // Next towers activate ~0.1s before abilities, so use 6s
      infoText: (data, _matches, output) => {
        const fireTowers = data.celestriadFireTower;
        const iceTowers = data.celestriadIceTower;
        const lightningTowers = data.celestriadLightningTower;
        if ((fireTowers.length + iceTowers.length + lightningTowers.length) !== 4)
          return;

        const res = data.myInitialResistance;
        const isClockwise = data.triggerSetConfig.celestriad === 'clockwise';

        const getDir16Towers = (towers: number[], clock: boolean): DirectionOutput16[] => {
          const dirNum1 = towers[0] ?? -1;
          if (towers.length === 2) {
            const dirNum2 = towers[1] ?? -1;
            const dirNumCW = dirNum1 < dirNum2 ? dirNum1 : dirNum2;
            const dirNumCCW = dirNum1 > dirNum2 ? dirNum1 : dirNum2;
            const dirCW = Directions.outputFrom16DirNum(dirNumCW);
            const dirCCW = Directions.outputFrom16DirNum(dirNumCCW);

            // Return in requested order
            return clock ? [dirCW, dirCCW] : [dirCCW, dirCW];
          }
          return [Directions.outputFrom16DirNum(dirNum1)];
        };

        // No debuff player
        if (res === undefined) {
          // Check which towers have two
          if (fireTowers.length === 2) {
            const dir = getDir16Towers(fireTowers, isClockwise)[1];
            if (dir === 'unknown' || dir === undefined)
              return output.fireTower2!();
            return output.fireTower2Dir!({ dir: output[dir]!() });
          }
          if (iceTowers.length === 2) {
            const dir = getDir16Towers(iceTowers, isClockwise)[1];
            if (dir === 'unknown' || dir === undefined)
              return output.iceTower2!();
            return output.iceTower2Dir!({ dir: output[dir]!() });
          }
          if (lightningTowers.length === 2) {
            const dir = getDir16Towers(lightningTowers, isClockwise)[1];
            if (dir === 'unknown' || dir === undefined)
              return output.lightningTower2!();
            return output.lightningTower2Dir!({ dir: output[dir]!() });
          }
          return output.twoTowerElement!();
        }

        // Players with vulnerability need to first determine where the tower
        // matching their vulnerability is
        const towers = data.celestriadDirNumToTower;
        const elementOrder = [
          towers[1], // Element 1 starts at NNE
          towers[6], // Element 2 starts at SE
          towers[12], // Element 3 starts at W
        ];

        // Get index of element matching player's resistance down
        // As towers remain static we can resolve in circular order
        // Next element is based on config: clockwise, or counterclockwise (wrap-around)
        const idx = elementOrder.indexOf(res);
        const configIdx = isClockwise ? 1 : 2;
        const towerSet = data.celestriadTowerSet;
        const nextIdx = (idx + configIdx + towerSet) % 3;
        const tower = elementOrder[nextIdx];

        if (tower === 'fire') {
          const dir = getDir16Towers(fireTowers, isClockwise)[0];
          if (dir === 'unknown' || dir === undefined)
            return output.fire!();
          return output.fireTowerDir!({ dir: output[dir]!() });
        }
        if (tower === 'ice') {
          const dir = getDir16Towers(iceTowers, isClockwise)[0];
          if (dir === 'unknown' || dir === undefined)
            return output.ice!();
          return output.iceTowerDir!({ dir: output[dir]!() });
        }
        if (tower === 'lightning') {
          const dir = getDir16Towers(lightningTowers, isClockwise)[0];
          if (dir === 'unknown' || dir === undefined)
            return output.lightning!();
          return output.lightningTowerDir!({ dir: output[dir]!() });
        }

        // Unknown tower order, use generic output
        const vuln = output[res]!();
        if (towerSet === 0)
          return isClockwise
            ? output.vulnTowerCW!({ tower: vuln })
            : output.vulnTowerCCW!({ tower: vuln });
        return isClockwise
          ? output.nextElementCW!()
          : output.nextElementCCW!();
      },
      outputStrings: {
        ...Directions.outputStrings16Dir,
        fireTowerDir: {
          en: 'Get ${dir} Fire',
        },
        iceTowerDir: {
          en: 'Get ${dir} Ice',
        },
        lightningTowerDir: {
          en: 'Get ${dir} Thunder',
        },
        fireTower2Dir: {
          en: 'Get ${dir} Fire #2',
        },
        iceTower2Dir: {
          en: 'Get ${dir} Ice #2',
        },
        lightningTower2Dir: {
          en: 'Get ${dir} Thunder #2',
        },
        fire: {
          en: 'Get Fire Tower',
        },
        ice: {
          en: 'Get Ice Tower',
        },
        lightning: {
          en: 'Get Thunder Tower',
        },
        fireTower2: {
          en: 'Get Fire Tower #2',
        },
        iceTower2: {
          en: 'Get Ice Tower #2',
        },
        lightningTower2: {
          en: 'Get Thunder Tower #2',
        },
        twoTowerElement: {
          en: 'Get Two Element Tower',
        },
        vulnTowerCW: {
          en: 'Get Tower CW of ${tower}',
        },
        vulnTowerCCW: {
          en: 'Get Tower CCW of ${tower}',
        },
        nextElementCW: {
          en: 'Get Next Element CW',
        },
        nextElementCCW: {
          en: 'Get Next Element CCW',
        },
      },
    },
    {
      id: 'DMU P5 Catastrophic Choice',
      // C24E follows up with BB4A Quake (Chariot)
      // C24F follows up with BB4B Tornado (Dynamo)
      // Occurs about 1s after towers appear
      type: 'StartsUsing',
      netRegex: { id: ['C24E', 'C24F'], source: 'Kefka', capture: true },
      alertText: (_data, matches, output) => {
        if (matches.id === 'C24E')
          return output.out!();
        return output.in!();
      },
      outputStrings: {
        in: Outputs.in,
        out: Outputs.out,
      },
    },
    {
      id: 'DMU P5 Stray Apocalypse Location',
      // 2 Exaflares start NW, and alternate NE every 3s
      // There are 6 total
      // They have 3 patterns they can spawn in:
      // Looking NE/NW: Left safe, middle safe, right safe
      // 2 safe rows in left/right pattern, 3 rows for middle; one row is large
      // (85, 80) Northwest + (70, 95) West => NW Right pattern
      // (115, 80) Northeast + (130, 95) East => NE Left pattern
      // (90, 75) NNW + (75, 90) WNW => NW Middle pattern
      // (110, 75) NNE + (125, 90) ENE => NE Middle pattern
      // (95, 70) N + (80, 85) NW => NW Left pattern
      // (105, 70) N + (120, 85) NE => NE Right pattern
      // Only need 1 Exa to know the pattern
      // StartsUsing lines can have bad data
      type: 'StartsUsingExtra',
      netRegex: { id: 'BB3C', capture: true },
      durationSeconds: 3.1,
      suppressSeconds: 1,
      infoText: (_data, matches, output) => {
        const x = parseFloat(matches.x);

        if (
          (x < 71) || // West
          (x > 84 && x < 86) // Northwest
        )
          return output.rightSafeNW!();
        if (
          (x > 129) || // East
          (x > 114 && x < 116) // Northeast
        )
          return output.leftSafeNE!();

        if (
          (x > 89 && x < 91) || // NNW
          (x > 74 && x < 76) // WNW
        )
          return output.middleSafeNW!();
        if (
          (x > 109 && x < 111) || // NNE
          (x > 124 && x < 125) // ENE
        )
          return output.middleSafeNE!();

        if (
          (x > 94 && x < 96) || // N
          (x > 79 && x < 81) // NW
        )
          return output.leftSafeNW!();
        if (
          (x > 104 && x < 106) || // N
          (x > 119 && x < 121) // NE
        )
          return output.rightSafeNE!();
      },
      outputStrings: {
        rightSafeNW: {
          en: 'NW: Right', // Right Out (NNE to ENE) + Left In (WNW to SSE)
        },
        leftSafeNW: {
          en: 'NW: Left', // Left Out (WSW to SSW) + Right In (NNW to ESE)
        },
        middleSafeNW: {
          en: 'NW: Middle', // Middle (NW to SE) + Out (NE/SW)
        },
        rightSafeNE: {
          en: 'NE: Right', // Right Out (ESE to SSE) + Left In (NNE to WSW)
        },
        leftSafeNE: {
          en: 'NE: Left', // Left Out (NNW to WNW) + Right In (ENE to SSW)
        },
        middleSafeNE: {
          en: 'NE: Middle', // Middle (NE to SW) + Out (NW/SE)
        },
      },
    },
    {
      id: 'DMU P5 Stray Entropy Spread',
      // This occurs during last set of exaflares
      type: 'StartsUsing',
      netRegex: { id: 'BB3E', source: 'Kefka', capture: false },
      response: Responses.spread('alert'),
    },
    {
      id: 'DMU P5 Forsaken Cast Counter',
      // BB35 Forsaken (Initial Cast)
      // BB38 Forsaken (Subsequent VFX casts)
      // The Forsaken Bonds stack is counted via DMU P3 Knock Down Collect and P5 Forsaken Counter
      type: 'StartsUsing',
      netRegex: { id: ['BB35', 'BB38'], source: 'Kefka', capture: false },
      suppressSeconds: 1,
      run: (data) => data.forsakenCount = data.forsakenCount + 1,
    },
    {
      id: 'DMU P5 Forsaken',
      // 9.7s castTime
      // This is followed by three untelegraphed BB36 roughly every 8.1s
      type: 'StartsUsing',
      netRegex: { id: 'BB35', source: 'Kefka', capture: true },
      delaySeconds: (_data, matches) => parseFloat(matches.castTime) - 5,
      durationSeconds: (_data, matches) => parseFloat(matches.castTime) - 5,
      alertText: (data, _matches, output) => {
        return output.numMech!({
          num: data.forsakenCount,
          mech: output.bigAoe!(),
        });
      },
      outputStrings: {
        ...forsakenP5OutputStrings,
        bigAoe: Outputs.bigAoe,
      },
    },
    {
      id: 'DMU P5 Forsaken Bonds',
      // BB39 Forsaken Bonds
      // This same headmarker is used for P3's Knock Down
      type: 'HeadMarker',
      netRegex: { id: headMarkerData['stompStack'], capture: true },
      condition: (data) => data.phase === 'p5',
      alertText: (data, matches, output) => {
        const target = matches.target;
        const stack = target === data.me
          ? output.stackOnYou!()
          : output.stackOnTarget!({ player: data.party.member(target) });
        return output.numMech!({
          num: data.forsakenCount,
          mech: stack,
        });
      },
      outputStrings: {
        ...forsakenP5OutputStrings,
        stackOnYou: Outputs.stackOnYou,
        stackOnTarget: Outputs.stackOnPlayer,
      },
    },
    {
      id: 'DMU P5 Forsaken (Untelegraphed)',
      // Last Forsaken doesn't do damage
      // Using headmarker rather than timelinetrigger
      type: 'HeadMarker',
      netRegex: { id: headMarkerData['stompStack'], capture: false },
      condition: (data) => data.phase === 'p5' && data.forsakenCount < 8,
      delaySeconds: 3.1, // ~8.1s after headmarker is the AOE
      alertText: (data, _matches, output) => {
        return output.numMech!({
          num: data.forsakenCount,
          mech: output.bigAoe!(),
        });
      },
      outputStrings: {
        ...forsakenP5OutputStrings,
        bigAoe: Outputs.bigAoe,
      },
    },
  ],
  timelineReplace: [
    {
      'locale': 'en',
      'replaceText': {
        'Future\'s End/Past\'s End': 'Future/Past\'s End',
        'Spelldriver/Spellscatter/Spellwave': 'Spelldriver/scatter/wave',
        'Longitudinal Implosion/Latitudinal Implosion': 'Long/Lat Implosion',
        'Fire III/Blizzard III/Thunder III': 'Fire/Blizzard/Thunder III',
        'Forsaken Ground/Forsaken Bonds': 'Forsaken Ground/Bonds',
      },
    },
    {
      'locale': 'de',
      'missingTranslations': true,
      'replaceSync': {
        'Black Hole': 'schwarz(?:e|er|es|en) Loch',
        'Chaos': 'Chaos',
        '(?<! )Exdeath': 'Exdeath',
        'Graven Image': 'heilig(?:e|er|es|en) Statue',
        'Kefka': 'Kefka',
        'Neo Exdeath': 'Neo Exdeath',
      },
      'replaceText': {
        'Aero III Assault': 'Wallendes Windga',
        'Aetherlink': 'Ätherbund',
        'All Things Ending': 'Ende aller Dinge',
        'Ave Maria': 'Ave Maria',
        'Big Bang': 'Quantengravitation',
        'Black Antilight': 'Dunkellicht des Toten',
        'Black Hole': 'Schwarzes Loch',
        'Black Spark': 'Schwarzer Funke',
        'Blizzard III(?! Blowout)': 'Eisga',
        'Blizzard III Blowout': 'Expandierendes Eisga',
        'Bowels of Agony': 'Quälende Eingeweide',
        'Catastrophic Choice': 'Katastrophenwahl',
        'Celestriad': 'Dreigestirn',
        'Chaotic Flare': 'Chaotische Flare',
        'Chaotic Flood': 'Chaotische Flut',
        'Chaotic Holy': 'Chaotisches Sanctus',
        'Cyclone': 'Tornado',
        'Damning Edict': 'Verdammendes Edikt',
        'Death Bolt': 'Todeskeil',
        'Death Bomb': 'Todesbombe',
        'Death Shriek': 'Todesschrei',
        'Death Surge': 'Todeswallung',
        'Death Wave': 'Todeswelle',
        'Definition of Insanity': 'Rekonstruktion',
        'Double-Trouble Trap': 'Fiese Falle',
        '(?<! )Earthquake': 'Erdbeben',
        'Edge of Death': 'Abgrund des Todes',
        'Explosion': 'Explosion',
        'Fell Forces': 'Magieangriff',
        '(?<! )Fire III': 'Feuga',
        'Flagrant Fire III': 'Flammendes Feuga',
        '(?<! )Flare(?! )': 'Flare',
        'Flare Diffusion': 'Flare-Diffusion',
        '(?<! )Flood(?! )': 'Flut',
        'Flood of Naught': 'Flut der Leere',
        'Forsaken(?! [BGN])': 'Verloren',
        'Forsaken Bonds': 'Verlorene Bunde',
        'Forsaken Ground': 'Verlorener Boden',
        'Forsaken Null': 'Verlorenes Sein',
        'Future\'s End': 'Ende der Zukunft',
        'Grand Cross': 'Supernova',
        'Graven Image': 'Göttliche Statue',
        'Gravitas': 'Gravitas',
        'Gravitational Wave': 'Gravitationswelle',
        'Gravity III': 'Graviga',
        '(?<! )Holy': 'Sanctus',
        'Hyperdrive': 'Hyperantrieb',
        'Idyllic Will': 'Idyllischer Wille',
        'Indolent Will': 'Träger Wille',
        'Indulgent Will': 'Nachsichtiger Wille',
        'Inferno': 'Flamme',
        'Intemperate Will': 'Unmäßiger Wille',
        'Kefka Says': 'Schelmische Seele',
        'Knock Down': 'Einschlag',
        'Latitudinal Implosion': 'Horizontale Implosion',
        'Light of Judgment': 'Licht des Urteils',
        'Longitudinal Implosion': 'Vertikale Implosion',
        'Look upon Me and Despair': 'Voller Körpereinsatz',
        'Maddening Orchestra': 'Symphonie des Wahns',
        'Mana Charge': 'Mana-Aufladung',
        'Mana Release': 'Mana-Entladung',
        'Max': 'Riese',
        'Meteor': 'Meteo',
        'Mystery Magic': 'Mysteriöse Magie',
        'Nothingness': 'Welle der Leere',
        'Past\'s End': 'Ende der Vergangenheit',
        'Pulse Wave': 'Pulswelle',
        '(?<![ h])Quake': 'Beben',
        'Revolting Ruin III': 'Revoltierendes Ruinga',
        'Shocking Impact': 'Heftiger Impakt',
        'Shockwave': 'Schockwelle',
        'Slap Happy': 'Kolossale Klatsche',
        'Spelldriver': 'Risikofaktor: Antrieb',
        'Spellscatter': 'Risikofaktor: Streuung',
        'Spellwave': 'Risikofaktor: Welle',
        'Stomp-a-Mole': 'Schallender Stampfer',
        'Stray Apocalypse': 'Chaosende',
        'Stray Entropy': 'Chaoswirbel',
        'Stray Flames': 'Chaosflammen',
        'Stray Spray': 'Chaosspritzer',
        'Tele-trouncing': 'Tückischer Teleport',
        'The Decisive Battle': 'Entscheidungsschlacht',
        'The Path of Light': 'Pfad des Lichts',
        'Thrumming Thunder III': 'Brachiales Blitzga',
        '(?<! )Thunder III': 'Blitzga',
        'Tornado': 'Tornado',
        'Trance': 'Trance',
        'Trine': 'Trine',
        'Tsunami': 'Tsunami',
        'Ultima Blaster': 'Ultima-Kanone',
        'Ultima Repeater': 'Multi-Ultima',
        'Ultima Upsurge': 'Ultima-Wallung',
        'Ultimate Embrace': 'Ultima-Umarmung',
        'Umbra Smash': 'Schattenschlag',
        'Vacuum Wave': 'Vakuumwelle',
        'Vitrophyre': 'Vitrophyr',
        'Wave Cannon': 'Wellenkanone',
        'White Antilight': 'Dunkellicht des Lebenden',
        'White Hole': 'Weißes Loch',
        'Wings of Destruction': 'Vernichtungsschwinge',
      },
    },
    {
      'locale': 'fr',
      'replaceSync': {
        'Black Hole': 'trou noir',
        'Chaos': 'Chaos',
        '(?<! )Exdeath': 'Exdeath',
        'Graven Image': 'statue divine',
        'Kefka': 'Kefka',
        'Neo Exdeath': 'Néo-Exdeath',
      },
      'replaceText': {
        '--targetable\\?--': '--Ciblable ?--',
        '--untargetable\\?--': '--Non ciblable ?--',
        'Down for the Count': 'Au tapis',
        '--both targetable--': '--Les deux sont ciblables--',
        '--single target--': '--Cible unique--',
        '--jump baited--': '--Saut attiré--',
        '--numbers--': '--Numéros--',
        '--accretion\\?--': '--Bourbier du chaos ?--',
        'Accretion Earthquake (\\d)\\?': 'Séisme Bourbier du chaos $1 ?',
        '--(\\d) tethers?--': '--$1 lien(s)--',
        '--Chaos untargetable\\?--': '--Chaos non ciblable ?--',
        '--Exdeath untargetable\\?--': '--Exdeath non ciblable ?--',
        '--first debuffs--': '--Premiers debuffs--',
        '--second debuffs--': '--Seconds debuffs--',
        '--third debuffs--': '--Troisièmes debuffs--',
        '--short debuffs--': '--Debuffs courts--',
        '--long debuffs--': '--Debuffs longs--',
        '--twisters/donuts\\?--': '--Tornades/donuts ?--',
        '--middle\\?--': '--Milieu ?--',
        '--Flood Tell (\\d)--': '--Indice Déluge $1--',
        'Flood \\(castbar\\)': 'Déluge (barre d\'incantation)',
        'Flood (\\d)': 'Déluge $1',
        '--(\\d)(st|nd|rd) tower--': '--Tour $1--',
        'Aero III Assault': 'Méga Vent véhément',
        'Aetherlink': 'Lien éthéré',
        'All Things Ending': 'Fin de toutes choses',
        'Ave Maria': 'Ave Maria',
        'Big Bang': 'Saillie',
        'Black Antilight': 'Lumière sombre du défunt',
        'Black Hole': 'Trou noir',
        'Black Spark': 'Étincelle noire',
        'Blizzard III(?! Blowout)': 'Méga Glace',
        'Blizzard III Blowout': 'Méga Glace propagatrice',
        'Bowels of Agony': 'Entrailles de l\'agonie',
        'Catastrophic Choice': 'Catastrophe double',
        'Celestriad': 'Tristella',
        'Chaotic Flare': 'Brasier chaotique',
        'Chaotic Flood': 'Déluge chaotique',
        'Chaotic Holy': 'Miracle chaotique',
        'Cyclone': 'Tornade',
        'Damning Edict': 'Décret accablant',
        'Death Bolt': 'Éclair fatal',
        'Death Bomb': 'Bombe fatale',
        'Death Shriek': 'Hurlement fatal',
        'Death Surge': 'Poussée fatale',
        'Death Wave': 'Vague fatale',
        'Definition of Insanity': 'Reconstruction',
        'Double-Trouble Trap': 'Pièges successifs',
        '(?<! )Earthquake': 'Séisme',
        'Edge of Death': 'Lisière de la mort',
        'Explosion': 'Explosion',
        'Fell Forces': 'Frappe maléfique',
        '(?<! )Fire III': 'Méga Feu',
        'Flagrant Fire III': 'Méga Feu faufilant',
        '(?<! )Flare(?! )': 'Brasier',
        'Flare Diffusion': 'Brasier diffuseur',
        '(?<! )Flood(?! )': 'Déluge',
        'Flood of Naught': 'Crue du néant',
        'Forsaken(?! [BGN])': 'Cataclysme',
        'Forsaken Bonds': 'Cataclysme lié',
        'Forsaken Ground': 'Cataclysme tellurique',
        'Forsaken Null': 'Cataclysme initial',
        'Future\'s End': 'Fin du futur',
        'Grand Cross': 'Croix suprême',
        'Graven Image': 'Statue divine',
        'Gravitas': 'Tir gravitationnel',
        'Gravitational Wave': 'Onde gravitationnelle',
        'Gravity III': 'Méga Gravité',
        '(?<! )Holy': 'Miracle',
        'Hyperdrive': 'Colonne de feu',
        'Idyllic Will': 'Volonté idyllique',
        'Indolent Will': 'Volonté indolente',
        'Indulgent Will': 'Volonté indulgente',
        'Inferno': 'Flammes',
        'Intemperate Will': 'Volonté intempérante',
        'Kefka Says': 'Âmes facétieuses',
        'Knock Down': 'Impact de canon',
        'Latitudinal Implosion': 'Implosion horizontale',
        'Light of Judgment': 'Triade guerrière',
        'Longitudinal Implosion': 'Implosion verticale',
        'Look upon Me and Despair': 'Moi, au naturel',
        'Maddening Orchestra': 'Symphonie de la démence',
        'Mana Charge': 'Concentration de mana',
        'Mana Release': 'Décharge de mana',
        'Max': 'Maxi',
        'Meteor': 'Météore',
        'Mystery Magic': 'Magie énigmatique',
        'Nothingness': 'Rayon du néant',
        'Past\'s End': 'Fin du passé',
        'Primordial Crust Quake': '',
        'Pulse Wave': 'Pulsation spirituelle',
        '(?<![ h])Quake': 'Séisme',
        'Revolting Ruin III': 'Méga Ruine ravageuse',
        'Shocking Impact': 'Impact puissant',
        'Shockwave': 'Onde de choc',
        'Slap Happy': 'Gifle cinglante',
        'Spelldriver': 'Péril magique chargé',
        'Spellscatter': 'Peril magique dispersé',
        'Spellwave': 'Peril magique ondulé',
        'Stomp-a-Mole': 'Piétinement frénétique',
        'Stray Apocalypse': 'Crépuscule chaotique',
        'Stray Entropy': 'Tourbillon chaotique',
        'Stray Flames': 'Flammes du chaos',
        'Stray Spray': 'Eaux du chaos',
        'Tele-trouncing': 'Téléportation perfide',
        'The Decisive Battle': 'Combat décisif',
        'The Path of Light': 'Voie de Lumière',
        'Thrumming Thunder III': 'Méga Foudre fourmillante',
        '(?<! )Thunder III': 'Méga Foudre',
        'Tornado': 'Tornade',
        'Trance': 'Transe',
        'Trine': 'Trine',
        'Tsunami': 'Raz-de-marée',
        'Ultima Blaster': 'Ultima fulgurante',
        'Ultima Repeater': 'Ultima en pagaille',
        'Ultima Upsurge': 'Ultima ulcérante',
        'Ultimate Embrace': 'Étreinte fatidique',
        'Umbra Smash': 'Fracas ombral',
        'Vacuum Wave': 'Vague de vide',
        'Vitrophyre': 'Vitrophyre',
        'Wave Cannon': 'Canon plasma',
        'White Antilight': 'Lumière sombre du vivant',
        'White Hole': 'Trou blanc',
        'Wings of Destruction': 'Aile de la destruction',
      },
    },
    {
      'locale': 'ja',
      'missingTranslations': true,
      'replaceSync': {
        'Black Hole': 'ブラックホール',
        'Chaos': 'カオス',
        '(?<! )Exdeath': 'エクスデス',
        'Graven Image': '神々の像',
        'Kefka': 'ケフカ',
        'Neo Exdeath': 'ネオエクスデス',
      },
      'replaceText': {
        'Aero III Assault': 'ずんずんエアロガ',
        'Aetherlink': 'エーテルリンク',
        'All Things Ending': '消滅の脚',
        'Ave Maria': 'アヴェ・マリア',
        'Big Bang': '突出',
        'Black Antilight': '死者の暗黒光',
        'Black Hole': 'ブラックホール',
        'Black Spark': 'ブラックスパーク',
        'Blizzard III(?! Blowout)': 'ブリザガ',
        'Blizzard III Blowout': 'ひろげるブリザガ',
        'Bowels of Agony': 'バウル・オブ・アゴニー',
        'Catastrophic Choice': '二択のカタストロフ',
        'Celestriad': 'スリースターズ',
        'Chaotic Flare': 'カオティックフレア',
        'Chaotic Flood': 'カオティックフラッド',
        'Chaotic Holy': 'カオティックホーリー',
        'Cyclone': 'たつまき',
        'Damning Edict': 'ダミングイーディクト',
        'Death Bolt': 'デスボルト',
        'Death Bomb': 'デスボム',
        'Death Shriek': 'デスシュリーク',
        'Death Surge': 'デスサージ',
        'Death Wave': 'デスウェーブ',
        'Definition of Insanity': '再構築',
        'Double-Trouble Trap': 'つぎつぎトラップ',
        '(?<! )Earthquake': 'じしん',
        'Edge of Death': '生死の境界',
        'Explosion': '爆発',
        'Fell Forces': '魔撃',
        '(?<! )Fire III': 'ファイガ',
        'Flagrant Fire III': 'めらめらファイガ',
        '(?<! )Flare(?! )': 'フレア',
        'Flare Diffusion': 'フレアディフュージョン',
        '(?<! )Flood(?! )': 'フラッド',
        'Flood of Naught': '無の氾濫',
        'Forsaken(?! [BGN])': 'ミッシング',
        'Forsaken Bonds': 'ミッシング・ボンド',
        'Forsaken Ground': 'ミッシング・グラウンド',
        'Forsaken Null': 'ミッシング・ゼロ',
        'Future\'s End': '未来の終焉',
        'Grand Cross': 'グランドクロス',
        'Graven Image': '神々の像',
        'Gravitas': '重力弾',
        'Gravitational Wave': '重力波',
        'Gravity III': 'グラビガ',
        '(?<! )Holy': 'ホーリー',
        'Hyperdrive': 'ハイパードライブ',
        'Idyllic Will': '睡魔の神気',
        'Indolent Will': '惰眠の神気',
        'Indulgent Will': '聖母の神気',
        'Inferno': 'ほのお',
        'Intemperate Will': '撲殺の神気',
        'Kefka Says': 'おちょくりソウル',
        'Knock Down': '着弾',
        'Latitudinal Implosion': 'ホリゾンタルインプロージョン',
        'Light of Judgment': '裁きの光',
        'Longitudinal Implosion': 'ヴァーティカルインプロージョン',
        'Look upon Me and Despair': 'ありのままのボクチン',
        'Maddening Orchestra': '狂気のオーケストラ',
        'Mana Charge': 'マジックチャージ',
        'Mana Release': 'マジックアウト',
        'Max': 'マキシマム',
        'Meteor': 'メテオ',
        'Mystery Magic': 'なぞなぞマジック',
        'Nothingness': '無の波動',
        'Past\'s End': '過去の終焉',
        'Pulse Wave': '波動弾',
        '(?<![ h])Quake': 'クエイク',
        'Revolting Ruin III': 'ばりばりルインガ',
        'Shocking Impact': '重衝撃',
        'Shockwave': '衝撃波',
        'Slap Happy': 'びんびんビンタ',
        'Spelldriver': 'スペルハザード・ドライブ',
        'Spellscatter': 'スペルハザード・スキャッター',
        'Spellwave': 'スペルハザード・ウェーブ',
        'Stomp-a-Mole': 'どんどこ地団駄',
        'Stray Apocalypse': '混沌の終末',
        'Stray Entropy': '混沌の渦',
        'Stray Flames': '混沌の炎',
        'Stray Spray': '混沌の水',
        'Tele-trouncing': 'ずびずばテレポ',
        'The Decisive Battle': '決戦',
        'The Path of Light': '光の波動',
        'Thrumming Thunder III': 'もりもりサンダガ',
        '(?<! )Thunder III': 'サンダガ',
        'Tornado': 'トルネド',
        'Trance': 'トランス',
        'Trine': 'トライン',
        'Tsunami': 'つなみ',
        'Ultima Blaster': 'アルテマブラスター',
        'Ultima Repeater': '連続アルテマ',
        'Ultima Upsurge': 'どきどきアルテマ',
        'Ultimate Embrace': '終末の双腕',
        'Umbra Smash': 'アンブラスマッシュ',
        'Vacuum Wave': '真空波',
        'Vitrophyre': '岩石弾',
        'Wave Cannon': '波動砲',
        'White Antilight': '生者の暗黒光',
        'White Hole': 'ホワイトホール',
        'Wings of Destruction': '破壊の翼',
      },
    },
    {
      'locale': 'cn',
      'replaceSync': {
        'Black Hole': '黑洞',
        'Chaos': '卡奥斯',
        '(?<! )Exdeath': '艾克斯迪司',
        'Graven Image': '众神之像',
        'Kefka': '凯夫卡',
        'Neo Exdeath': '新生艾克斯迪司',
      },
      'replaceText': {
        '\\(castbar\\)': '(咏唱栏)',
        '\\(Chaos': '(卡奥斯',
        '\\(Exdeath': '(艾克斯迪司',
        '\\(Pop Window\\)': '(引爆)',
        '--1st tower--': '--第一轮塔--',
        '--2nd tower--': '--第二轮塔--',
        '--3rd tower--': '--第三轮塔--',
        '--accretion\\?--': '--混沌之泥土?--',
        '--both targetable--': '--都可选中--',
        '--Chaos untargetable\\?--': '--卡奥斯不可选中?--',
        '--Exdeath untargetable\\?--': '--艾克斯迪司不可选中?--',
        '--first debuffs--': '--第一轮 Debuff--',
        '--Flood Tell ': '--洪水预兆',
        '--jump baited--': '--诱导跳跃--',
        '--long debuffs--': '--长 Debuff--',
        '--middle\\?--': '--中间?--',
        '--numbers--': '--麻将--',
        '--second debuffs--': '--第二轮 Debuff--',
        '--short debuffs--': '--短 Debuff--',
        '--single target--': '--单目标--',
        'tether--': '线--',
        'tethers--': '线--',
        '--targetable\\?--': '--可选中?--',
        '--third debuffs--': '--第三轮 Debuff--',
        '--twisters/donuts\\?--': '--旋风/月环?--',
        '--untargetable\\?--': '--不可选中?--',
        'Accretion Earthquake': '混沌之泥土 地震',
        'Aero III Assault': '疼飕飕暴风',
        'Aetherlink': '以太连接',
        'All Things Ending': '消灭之脚',
        'Ave Maria': '圣母颂',
        'Big Bang': '顶起',
        'Black Antilight': '死者暗黑光',
        'Black Hole': '黑洞',
        'Black Spark': '暗黑火花',
        'Blizzard III(?! Blowout)': '冰封',
        'Blizzard III Blowout': '扩大大冰封',
        'Bowels of Agony': '深层痛楚',
        'Catastrophic Choice': '二选一的灾祟',
        'Celestriad': '三星',
        'Chaotic Flare': '混沌核爆',
        'Chaotic Flood': '混沌洪水',
        'Chaotic Holy': '混沌神圣',
        'Cyclone': '龙卷风',
        'Damning Edict': '诅咒敕令',
        'Death Bolt': '死亡落雷',
        'Death Bomb': '死亡爆弹',
        'Death Shriek': '死亡尖叫',
        'Death Surge': '死亡波涛',
        'Death Wave': '死亡波纹',
        'Definition of Insanity': '重构',
        'Double-Trouble Trap': '连环环陷阱',
        'Down for the Count': '击倒',
        '(?<! )Earthquake': '地震',
        'Edge of Death': '生死之境',
        'Explosion': '爆炸',
        'Fell Forces': '魔击',
        '(?<! )Fire III': '爆炎',
        'Flagrant Fire III': '呼啦啦爆炎',
        '(?<! )Flare(?! )': '核爆',
        'Flare Diffusion': '核爆扩散',
        '(?<! )Flood(?! of| tell)': '洪水',
        'Flood of Naught': '无之泛滥',
        'Forsaken(?! [BGN])': '遗弃末世',
        'Forsaken Bonds': '遗弃末狱',
        'Forsaken Ground': '遗弃末地',
        'Forsaken Null': '遗弃末点',
        'Future\'s End': '未来终结',
        'Grand Cross': '大十字',
        'Graven Image': '众神之像',
        'Gravitas': '重力弹',
        'Gravitational Wave': '重力波',
        'Gravity III': '强重力',
        '(?<! )Holy': '神圣',
        'Hyperdrive': '超驱动',
        'Idyllic Will': '睡魔的神气',
        'Indolent Will': '懒惰的神气',
        'Indulgent Will': '圣母的神气',
        'Inferno': '烈焰',
        'Intemperate Will': '扑杀的神气',
        'Kefka Says': '闹哄哄魂击',
        'Knock Down': '轰击',
        'Latitudinal Implosion': '纬度聚爆',
        'Light of Judgment': '制裁之光',
        'Longitudinal Implosion': '经度聚爆',
        'Look upon Me and Despair': '本色出演的我',
        'Maddening Orchestra': '癫狂交响曲',
        'Mana Charge': '魔法储存',
        'Mana Release': '魔法放出',
        'Max': '放大',
        'Meteor': '陨石',
        'Mystery Magic': '玄乎乎魔法',
        'Nothingness': '无之波动',
        'Past\'s End': '过去终结',
        'Primordial Crust Quake': '混沌之土 地震',
        'Pulse Wave': '波动弹',
        '(?<![ h])Quake': '地震',
        'Revolting Ruin III': '恶狠狠毁荡',
        'Shocking Impact': '重冲击',
        'Shockwave': '冲击波',
        'Slap Happy': '响亮亮耳光',
        'Spelldriver': '咏唱危机·驱动',
        'Spellscatter': '咏唱危机·散碎',
        'Spellwave': '咏唱危机·波动',
        'Stomp-a-Mole': '轰隆隆跺脚',
        'Stray Apocalypse': '混沌末世',
        'Stray Entropy': '混沌涡旋',
        'Stray Flames': '混沌之炎',
        'Stray Spray': '混沌之水',
        'Tele-trouncing': '唰啦啦传送',
        'The Decisive Battle': '决战',
        'The Path of Light': '光之波动',
        'Thrumming Thunder III': '劈啪啪暴雷',
        '(?<! )Thunder III': '暴雷',
        'Tornado': '龙卷',
        'Trance': '幻化',
        'Trine': '异三角',
        'Tsunami': '海啸',
        'Ultima Blaster': '究极冲击波',
        'Ultima Repeater': '连续究极',
        'Ultima Upsurge': '扑腾腾究极',
        'Ultimate Embrace': '终末双腕',
        'Umbra Smash': '本影爆碎',
        'Vacuum Wave': '真空波',
        'Vitrophyre': '岩石弹',
        'Wave Cannon': '波动炮',
        'White Antilight': '生者暗黑光',
        'White Hole': '白洞',
        'Wings of Destruction': '破坏之翼',
      },
    },
    {
      'locale': 'ko',
      'missingTranslations': true,
      'replaceSync': {
        'Black Hole': '블랙홀',
        'Chaos': '카오스',
        '(?<! )Exdeath': '엑스데스',
        'Graven Image': '신들의 상',
        'Kefka': '케프카',
        'Neo Exdeath': '네오 엑스데스',
      },
      'replaceText': {
        '\\(Pop Window\\)': '(활성화)',
        '\\(castbar\\)': '(시전바)',
        '\\(Chaos': '(카오스',
        '\\(Exdeath': '(엑스데스',
        '--numbers--': '--숫자--',
        '--accretion\\?--': '--혼돈의 진흙?--',
        '--untargetable\\?--': '--타겟 불가능?--',
        '--middle\\?--': '--중앙?--',
        '--Chaos untargetable\\?--': '--카오스 타겟 불가능?--',
        '--Exdeath untargetable\\?--': '--엑스데스 타겟 불가능?--',
        'Accretion Earthquake': '혼돈의 진흙 지진',
        'Aero III Assault': '갈기갈기 에어로가',
        'Aetherlink': '에테르 연결',
        'All Things Ending': '소멸의 발차기',
        'Ave Maria': '아베 마리아',
        'Big Bang': '돌출',
        'Black Antilight': '죽은 자의 암흑광',
        'Black Hole': '블랙홀',
        'Black Spark': '검은 불꽃',
        'Blizzard III(?! Blowout)': '블리자가',
        'Blizzard III Blowout': '널리널리 블리자가',
        'Bowels of Agony': '고통의 심핵',
        'Catastrophic Choice': '두 가지 선택의 참사',
        'Celestriad': '세 개의 별',
        'Chaotic Flare': '혼돈의 플레어',
        'Chaotic Flood': '혼돈의 홍수',
        'Chaotic Holy': '혼돈의 홀리',
        'Cyclone': '회오리',
        'Damning Edict': '파멸 포고',
        'Death Bolt': '죽음의 번개',
        'Death Bomb': '죽음의 폭탄',
        'Death Shriek': '죽음의 비명',
        'Death Surge': '죽음의 격동',
        'Death Wave': '죽음의 파도',
        'Definition of Insanity': '재구성',
        'Double-Trouble Trap': '줄줄이 함정',
        'Down for the Count': '행동 불가',
        '(?<! )Earthquake': '지진',
        'Edge of Death': '생사의 갈림길',
        'Explosion': '폭발',
        'Fell Forces': '마격',
        '(?<! )Fire III': '파이가',
        'Flagrant Fire III': '이글이글 파이가',
        '(?<! )Flare(?! )': '플레어',
        'Flare Diffusion': '확산 플레어',
        '(?<! )Flood(?! )': '플러드',
        'Flood of Naught': '무의 범람',
        'Forsaken(?! [BGN])': '행방불명',
        'Forsaken Bonds': '행방불명: 유대',
        'Forsaken Ground': '행방불명: 지면',
        'Forsaken Null': '행방불명: 소실',
        'Future\'s End/Past\'s End': '과거/미래의 종언',
        'Grand Cross': '그랜드크로스',
        'Graven Image': '신들의 상',
        'Gravitas': '중력탄',
        'Gravitational Wave': '중력파',
        'Gravity III': '그라비가',
        '(?<! )Holy': '홀리',
        'Hyperdrive': '하이퍼드라이브',
        'Idyllic Will': '수마의 신기',
        'Indolent Will': '태만의 신기',
        'Indulgent Will': '성모의 신기',
        'Inferno': '화염',
        'Intemperate Will': '박살의 신기',
        'Kefka Says': '꼭두각시 영혼',
        'Knock Down': '착탄',
        'Light of Judgment': '심판의 빛',
        'Longitudinal Implosion/Latitudinal Implosion': '가로/세로 내파',
        'Look upon Me and Despair': '있는 그대로의 나',
        'Maddening Orchestra': '광기의 오케스트라',
        'Mana Charge': '마력 충전',
        'Mana Release': '마력 방출',
        'Max': '맥시멈',
        'Meteor': '메테오',
        'Mystery Magic': '알쏭달쏭 마법',
        'Nothingness': '무의 파동',
        'Primordial Crust Quake': '혼돈의 흙 퀘이크',
        'Pulse Wave': '파동탄',
        '(?<![ h])Quake': '퀘이크',
        'Revolting Ruin III': '파삭파삭 루인가',
        'Shocking Impact': '겹충격',
        'Shockwave': '충격파',
        'Slap Happy': '철썩철썩 따귀',
        'Spelldriver/Spellscatter/Spellwave': '위험한 주문: 집중/분산/파동',
        'Stomp-a-Mole': '쿵쿵 발 구르기',
        'Stray Apocalypse': '혼돈의 종말',
        'Stray Entropy': '혼돈의 와류',
        'Stray Flames': '혼돈의 불',
        'Stray Spray': '혼돈의 물',
        'Tele-trouncing': '성큼성큼 텔레포',
        'The Decisive Battle': '결전',
        'The Path of Light': '빛의 파동',
        'Thrumming Thunder III': '찌릿찌릿 선더가',
        '(?<! )Thunder III': '선더가',
        'Tornado': '토네이도',
        'Trance': '자아도취',
        'Trine': '트라인',
        'Tsunami': '해일',
        'Ultima Blaster': '알테마 블래스터',
        'Ultima Repeater': '연속 알테마',
        'Ultima Upsurge': '두근두근 알테마',
        'Ultimate Embrace': '종말의 포옹',
        'Umbra Smash': '그림자 타격',
        'Vacuum Wave': '진공파',
        'Vitrophyre': '암석탄',
        'Wave Cannon': '파동포',
        'White Antilight': '산 자의 암흑광',
        'White Hole': '화이트홀',
        'Wings of Destruction': '파괴의 날개 ',
      },
    },
  ],
};

export default triggerSet;
