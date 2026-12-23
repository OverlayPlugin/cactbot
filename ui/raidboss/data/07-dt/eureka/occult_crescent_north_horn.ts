import Conditions from '../../../../../resources/conditions';
// import PhantomJobUtils from '../../../../../resources/occult_crescent_common';
import ZoneId from '../../../../../resources/zone_id';
import { RaidbossData } from '../../../../../types/data';
import { TriggerSet } from '../../../../../types/trigger';

export interface Data extends RaidbossData {
  ce?: string;
  phantomJob?: string;
  phantomJobLevel?: number;
}

// List of events:
// https://github.com/xivapi/ffxiv-datamining/blob/master/csv/en/DynamicEvent.csv
//
// These ids are (unfortunately) gathered by hand and don't seem to correlate
// to any particular bits of data.  However, there's a game log message when you
// register for a CE and an 0x21 message with this id when you accept and
// teleport in.  This avoids having to translate all of these names and also
// guarantees that the player is actually in the CE for the purpose of
// filtering triggers.
const ceIds: { [ce: string]: string } = {
  manyMouthsToFeed: '39B',
  doubledTrouble: '398',
  quarriedAway: '397',
  forbiddenFolios: '39A',
  cursedResurgence: '3B9',
  imbalancedDiet: '3BF',
  webOfTerror: '3CA',
  aBeastUnleashed: '3C0',
  darkArtistry: '3A8',
  familiarTactics: '390',
  appallingBehavior: '3BA',
  tinyTerror: '3CC',
  lostOnTheWind: '3A9',
  aheadOfTheCompetition: '3BC',
  acceptNoImitators: '3CB',
  // Forked Tower: Magic and Forked Tower: Magic (Extreme) share CE IDs.
  twoHeadedAevis: '389',
  lowerVestibule: '38D',
  swordDancer: '38A',
  centralMezzanine: '38E',
  necrophobia: '38B',
  upperVeil: '38F',
  theIndex: '38C',
};

/*
const headMarkerData = {
} as const;
*/

// Used to filter the GainsEffect for Phantom Job Tracker
const phantomJobEffectIds = [
  '1092', // Freelancer
  '1106', // Knight
  '1107', // Berserker
  '1108', // Monk
  '1109', // Ranger
  '1110', // Oracle
  '1111', // Thief
  '110A', // Samurai
  '110B', // Bard
  '110C', // Geomancer
  '110D', // Time Mage
  '110E', // Cannonneer
  '110F', // Chemist
  '12C3', // Mystic Knight
  '12C4', // Gladiator
  '12C5', // Dancer
  '14D0', // Ninja
  '14D1', // White Mage
  '14D2', // Black Mage
  '14D3', // Dragoon
  '14D4', // Summoner
  '14D5', // Blue Mage
  '14D6', // Red Mage
  '14D7', // Necromancer
];

const triggerSet: TriggerSet<Data> = {
  id: 'TheOccultCrescentNorthHorn',
  zoneId: ZoneId.TheOccultCrescentNorthHorn,
  comments: {
    en: 'Occult Crescent North Horn critical encounter triggers/timeline.',
    fr: 'Triggers/timeline des combattants critiques de la Corne Nord du Croissant occulte.',
    cn: '蜃景幻界新月岛 北征之章 紧急遭遇战 触发器/时间轴。',
    ko: '초승달 섬: 북부편 비상 조우 트리거/타임라인',
  },
  timelineFile: 'occult_crescent_north_horn.txt',
  initData: () => ({}),
  resetWhenOutOfCombat: false,
  timelineTriggers: [],
  triggers: [
    // ---------------------- Setup --------------------------
    {
      id: 'Occult Crescent North Horn Critical Encounter',
      type: 'ActorControl',
      netRegex: { command: '80000014' },
      run: (data, matches) => {
        // This fires when you win, lose, or teleport out.
        if (matches.data0 === '00') {
          if (data.ce !== undefined && data.options.Debug)
            console.log(`Stop CE: ${data.ce}`);
          // Stop any active timelines.
          data.StopCombat();
          // Prevent further triggers for any active CEs from firing.
          delete data.ce;
          return;
        }

        delete data.ce;
        const ceId = matches.data0.toUpperCase();
        for (const key in ceIds) {
          if (ceIds[key] === ceId) {
            if (data.options.Debug)
              console.log(`Start CE: ${key} (${ceId})`);
            data.ce = key;
            return;
          }
        }

        if (data.options.Debug)
          console.log(`Start CE: ??? (${ceId})`);
      },
    },
    {
      id: 'Occult Crescent North Horn Phantom Job Tracker',
      // count also contains a Phantom Job id and level, it's supposed to be two bytes but has weird padding in logs
      // Expecting first two characters to be part of Phantom Job id, and the later two to be the level
      // First digit (South Horn jobs) and first two (North Horn jobs) are the job:
      // Introduced in North Horn:
      // Necromancer = 17
      // Red Mage = 16
      // Blue Mage = 15
      // Summoner = 14
      // Dragoon = 13
      // Black Mage = 12
      // White Mage = 11
      // Ninja = 10
      // Introduced in South Horn:
      // Dancer = F
      // Gladiator = E
      // Mystic Knight = D
      // Thief = C
      // Oracle = B
      // Chemist = A
      // Cannoneer = 9
      // Time Mage = 8
      // Geomancer = 7
      // Bard = 6
      // Samurai = 5
      // Ranger = 4
      // Monk = 3
      // Berserker = 2
      // Knight = 1
      // Freelancer = null
      // Freelancer level is accumulation of maxed jobs +1, can also be inferred from stacks of Phantom Mastery (1082)
      type: 'GainsEffect',
      netRegex: { effectId: [...phantomJobEffectIds], capture: true },
      condition: Conditions.targetIsYou(),
      run: (data, matches) => {
        data.phantomJob = matches.effectId;
        const jobData = matches.count?.padStart(4, '0');

        // Assuming this isn't possible given the filter on statuses
        if (jobData === undefined)
          return;

        data.phantomJobLevel = parseInt(jobData.slice(2), 16);
      },
    },
    /*
    {
      id: 'Occult Crescent Forked Tower: Magic Clear Data',
      type: 'SystemLogMessage',
      // "is no longer sealed"
      netRegex: { id: '7DE', capture: false },
      run: (data) => ,
    },
    */
    // ---------------------- CEs --------------------------
    // ------------------- FATEs -----------------------
    // ------------------- Forked Tower: Magic -----------------------
    // -------------- Forked Tower: Magic (Extreme) ------------------
  ],
  timelineReplace: [
    {
      'locale': 'en',
      'replaceText': {
        'Claw to Tail/Tail to Claw \\(Tail/Claw\\)': 'Tail/Claw',
        'Claw to Tail \\(Tail\\)': 'Tail',
        'Tail to Claw \\(Claw\\)': 'Claw',
        'Nigh-drawn Eruption/Far-flung Eruption': 'Nigh-drawn/Far-flung Eruption',
        'Far-flung Eruption/Nigh-drawn Eruption': 'Far-flung/Nigh-drawn Eruption',
        'Knowledge Level 4 Holy/Knowledge Level 3 Flare/Knowledge Level 5 Death/Prime Knowledge Level Death':
          'Knowledge Level Check',
        'Central Gardening/Side Gardening': 'Central/Side Gardening',
        'Side Gardening/Central Gardening': 'Side/Central Gardening',
        'Regurgitomato/Regurgitonion': 'Regurgitomato/onion',
        'Regurgitonion/Regurgitomato': 'Regurgitonion/tomato',
        'Rotten Tomato/Rotten Onion': 'Rotten Tomato/Onion',
        'Shapeshifting Supercell': 'Supercell',
        'Right-Left Combination/Left-Right Combination': 'Right-Left/Left-Right Combination',
        'Tiny Flare/Tiny Holy': 'Tiny Flare/Holy',
        'Storm\'s Breath/Poison Breath': 'Storm\'s/Poison Breath',
        'Ancient Fire III/Ancient Blizzard III/Ancient Thunder III':
          'Ancient Fire/Blizzard/Thunder III',
        'Ancient Blizzard III/Ancient Thunder III/Ancient Fire III':
          'Ancient Blizzard/Thunder/Fire III',
        'Ancient Thunder III/Ancient Fire III/Ancient Blizzard III':
          'Ancient Thunder/Fire/Blizzard III',
        'Severed Fire III/Severed Blizzard III/Severed Thunder III':
          'Severed Fire/Blizzard/Thunder III',
        'Severed Blizzard III/Severed Thunder III/Severed Fire III':
          'Severed Blizzard/Thunder/Fire III',
        '(?<!/)Ancient Fire III/Ancient Blizzard III(?!/)': 'Ancient Fire/Blizzard III',
        'Ancient Fire III/Ancient Thunder III': 'Ancient Fire/Thunder III',
        'Ancient Blizzard III/Ancient Fire III': 'Ancient Blizzard/Fire III',
        '(?<!/)Ancient Blizzard III/Ancient Thunder III(?!/)': 'Ancient Blizzard/Thunder III',
        '(?<!/)Ancient Thunder III/Ancient Fire III(?!/)': 'Ancient Thunder/Fire III',
        'Ancient Thunder III/Ancient Blizzard III': 'Ancient Thunder/Blizzard III',
        'Severed Fire III/Severed Blizzard III(?!/)': 'Severed Fire/Blizzard III',
        'Severed Blizzard III/Severed Fire III': 'Severed Blizzard/Fire III',
        '(?<!/)Severed Blizzard III/Severed Thunder III(?!/)': 'Severed Blizzard/Thunder III',
        'Fire IV/Blizzard IV/Thunder IV': 'Element',
        'Blizzard IV/Thunder IV/Fire IV': 'Element',
        'Thunder IV/Fire IV/Blizzard IV': 'Element',
      },
    },
    {
      'locale': 'de',
      'missingTranslations': true,
      'replaceSync': {},
      'replaceText': {},
    },
    {
      'locale': 'fr',
      'missingTranslations': true,
      'replaceSync': {},
      'replaceText': {},
    },
    {
      'locale': 'ja',
      'missingTranslations': true,
      'replaceSync': {},
      'replaceText': {},
    },
    {
      'locale': 'cn',
      'replaceSync': {
        'Abductor(?!\'s Plume)': '诱拐魔',
        'Abductor\'s Plume': '诱拐魔的羽毛',
        'Alabaster Blade': '雪石膏之剑',
        'Algol': '阿尔戈尔',
        'Arachne Daughter': '阿剌克涅之女',
        'Arbatel': '古术魔典',
        'Arcane Sphere': '立体魔法阵',
        'Atlas Carbuncle': '负隅宝石兽',
        'Ball Lightning': '雷球',
        'Ball of Fire': '火球',
        'Ball of Levin': '雷球',
        'Biting Wind': '烈风',
        'Blue Head': '蓝头',
        'Claret Dragon': '赤龙',
        'Conjured Calofisteri': '卡洛菲斯提莉二重身',
        'Crescent Arachne': '新月阿剌克涅',
        'Dancing Sword': '舞动之剑',
        'Elm Gigas': '神木巨人',
        'Entanglement': '魔发束缚',
        'Foretold Phenomenon': '预言现象',
        'Green Head': '绿头',
        'Holy Sphere': '(?:光球|神圣球)',
        '(?<!Transcribed )Index': '目录',
        'Lithe Lock': '魔发',
        'Long-dead Explorer': '古代探险家的亡灵',
        'Long-dead Pirate': '古代海贼的亡灵',
        'Metamorph': '变形法师',
        'Necrohaze': '僵尸毒气',
        'Necrophobia': '惧死者',
        'Page 16': '16页',
        'Page 512': '512页',
        'Page 64': '64页',
        'Page 8': '8页',
        'Pallkeeper': '咒力的替身',
        'Pallmagia': '惨白魔人',
        'Pelekys': '提蔛',
        'Phantom Hydra': '魔许德拉',
        'Phantom Necromancer': '魔亡灵法师',
        'Scale-smasher': '横扫者',
        'Severing Head': '屏障头',
        'Storm Generator': '闪雷机',
        'Summoned Bomb': '被召唤的爆弹怪',
        'Swirling Orb': '冰球',
        'Sword Dancer': '剑舞者',
        'Tiny Apprentice': '小小学徒',
        'Tiny Mage': '小小法师',
        'Topaz Stone': '黄宝石',
        'Tower Slime': '两歧塔粘液怪',
        'Transcribed Index': '目录的幻影',
        'Two-headed Aevis': '双头怪鸟',
      },
      'replaceText': {
        '--3 shields up--': '--3 层护盾--',
        '--adds swap--': '--小怪交换--',
        '--adds targetable\\?--': '--小怪可选中?--',
        '--adds--': '--小怪--',
        '--blizzard tethers--': '--冰连线--',
        '--blizzard/thunder/fire tethers--': '--冰/雷/火连线--',
        '--boss targetable\\?--': '--BOSS 可选中?--',
        '--cardinal wind--': '--正点风--',
        '--cardinal--': '--正点--',
        '--east/west--': '--东/西--',
        '--fire tethers--': '--火连线--',
        '--fire/blizzard tethers--': '--火/冰连线--',
        '--fire/blizzard/thunder tethers--': '--火/冰/雷连线--',
        '--ice orbs--': '--冰球--',
        '--ice/lightning orbs\\?--': '--冰/雷球?--',
        '--knockback\\?--': '--击退?--',
        '--lighning orbs--': '--雷球--',
        '--lighning/ice orbs\\?--': '--雷/冰球?--',
        '--middle ': '--中间 ',
        '--north/east inner\\?--': '--北/东内圈?--',
        '--north/east\\?--': '--北/东?--',
        '--north/south\\?--': '--北/南?--',
        '--quadrant discs--': '--象限圆盘--',
        '--random discs--': '--随机圆盘--',
        '--Reset--': '--重置--',
        '--single target--': '--单体目标--',
        '--thunder tethers--': '--雷连线--',
        '--wall--': '--墙--',
        '--ward targetable--': '--魔法障壁可选中--',
        '--west/north inner\\?--': '--西/北内圈?--',
        '--west/north/east inner\\?--': '--西/北/东内圈?--',
        '\\bAim\\b': '盯准',
        '\\bAll for One\\b': '全员集合！',
        '\\bTurn\\b': '回旋',
        '(?<!/)Left Dual Cut': '左双重魔发斩',
        '(?<!/)Left Martial Mystique': '左秘法剑',
        '(?<!/)Right Dual Cut': '右双重魔发斩',
        '(?<!/)Right Martial Mystique': '右秘法剑',
        '(?<!Coif )Change': '变身',
        '(?<!Dark )(?<!Tiny )(?<!Hell)(?<!Level 3 )Flare': '核爆',
        '(?<!Diminutive )Dualcast': '连续咏唱',
        '(?<!Fourfold )Attack Order': '攻击命令',
        '(?<!Inspirited )Hurricane': '飓风',
        '(?<!Left )(?<!Right )Dual Cut': '双重魔发斩',
        '(?<!Left )(?<!Right )Martial Mystique': '秘法剑',
        '(?<!Severed )Dark Current': '黑暗奔流',
        '(?<!Spinning )Inhale': '吸引',
        '(?<!Tiny )Meteor': '陨石',
        '\\(2-mage\\)': '(2法师)',
        '\\(3-mage\\)': '(3法师)',
        '\\(4-mage\\)': '(4法师)',
        '\\(adds\\)': '(小怪)',
        '\\(Bell\\)': '(铃)',
        '\\(Big \\+ Bottom\\)': '(大 + 下)',
        '\\(boss\\)': '(BOSS)',
        '\\(Bottom\\)': '(下)',
        '\\(Bow/Harp\\)': '(弓/竖琴)',
        '\\(Bow\\)': '(弓)',
        '\\(cast\\)': '(读条)',
        '\\(Cerberus\\)': '(刻耳柏洛斯)',
        '\\(Claw\\)': '(爪)',
        '\\(expanding\\)': '(扩散)',
        '\\(Extreme\\)': '(极)',
        '\\(Fan/Cerberus\\)': '(风扇/刻耳柏洛斯)',
        '\\(Fan\\)': '(风扇)',
        '\\(fire\\)': '(火)',
        '\\(Front/Back/Sides\\)': '(前/后/两侧)',
        '\\(Front/Back\\)': '(前/后)',
        '\\(Harp/Bow\\)': '(竖琴/弓)',
        '\\(Harp\\)': '(竖琴)',
        '\\(holy/poison\\)': '(神圣/毒)',
        '\\(holy\\)': '(神圣)',
        '\\(ice/levin/fire\\)': '(冰/雷/火)',
        '\\(ice\\)': '(冰)',
        '\\(in/far\\)': '(内/远)',
        '\\(In/Out\\)': '(内/外)',
        '\\(levin/fire\\)': '(雷/火)',
        '\\(levin\\)': '(雷)',
        '\\(Line\\)': '(直线)',
        '\\(lines\\)': '(直线)',
        '\\(Long/Short\\)': '(长/短)',
        '\\(Long\\)': '(长)',
        '\\(Middle CCW\\)': '(中圈逆时针)',
        '\\(Middle CW/CCW\\)': '(中圈顺时针/逆时针)',
        '\\(Middle CW\\)': '(中圈顺时针)',
        '\\(Middle/Sides\\)': '(中间/两侧)',
        '\\(Normal\\)': '(普通)',
        '\\(Out/In\\)': '(外/内)',
        '\\(Outer CCW/CW\\)': '(外圈逆时针/顺时针)',
        '\\(Outer CCW\\)': '(外圈逆时针)',
        '\\(Outer CW\\)': '(外圈顺时针)',
        '\\(Outer/Middle CW/CCW\\)': '(外圈/中圈顺时针/逆时针)',
        '\\(poison/levin\\)': '(毒/雷)',
        '\\(poison\\)': '(毒)',
        '\\(rotating\\)': '(旋转)',
        '\\(Short/Long\\)': '(短/长)',
        '\\(Short\\)': '(短)',
        '\\(Sides/Front/Back\\)': '(两侧/前/后)',
        '\\(Sides/Middle\\)': '(两侧/中间)',
        '\\(Sides\\)': '(两侧)',
        '\\(Small \\+ Bottom\\)': '(小 + 下)',
        '\\(stopped\\)': '(停止)',
        '\\(Sword\\)': '(剑)',
        '\\(Tail/Claw\\)': '(尾/爪)',
        '\\(Tail\\)': '(尾)',
        '\\(Top\\)': '(上)',
        'Elemental Cascade(?!\\s*\\()': '元素冲击波',
        'Elemental Cascade(?=\\s*\\()': '元素倾泻',
        'Hair Shears \\(pull-in\\)': '剪发 (吸引)',
        'Hair Shears(?! \\(pull-in\\))': '交叉控制',
        'Mark': '标记',
        'Acclaim': '称誉',
        'Acrid Rain': '毒雨',
        'Aerosnare': '疾风流散',
        'Aetherial Ward': '魔法障壁',
        'All-consuming Flames': '全知劫火',
        'All-knowing Flames': '全知烈火',
        'Ancient Aero III': '古代暴风',
        'Ancient Aero(?! III)': '古代疾风',
        'Ancient Blizzard III': '古代冰封',
        'Ancient Fire III': '古代爆炎',
        'Ancient Thunder III': '古代暴雷',
        'Arachnid Funnel': '蜘蛛突进',
        'Arachnid Web': '蜘蛛网',
        'Arcane Aggregation': '生成魔法球',
        'Arcane Beacon': '魔阵光',
        'Arcane Revelation': '魔法阵展开',
        'Arcane Rule': '魔力书写',
        'Archaeofury': '太古之怒',
        'Asymmetric Coif Change': '魔发变化·二段',
        'Aura Burst': '灵气爆',
        'Bad Breath': '臭气',
        'Baleful Blowout': '生发',
        'Bedrock Uplift': '地面隆起',
        'Blackened Rain': '暗雨',
        '\\bBlaze\\b': '冰焰',
        'Blazeloop': '冰焰凝环',
        'Blizzard IV': '冰澈',
        'Blot': '溅墨',
        'Book Drop': '丢书',
        'Breath in Threes': '三重吐息',
        'Buffet': '突风',
        'Calamitous Thunderclap': '灾厄惊雷',
        'Capitation': '魔具召唤',
        'Catching': '扩散',
        'Cauterize': '低温俯冲',
        'Central Gardening': '中央鞭打',
        'Claw to Tail': '利爪凶尾',
        'Cleansing': '天崩地裂',
        'Clearout': '横扫',
        'Clockwise': '顺时针',
        'Comet': '彗星',
        'Conformity': '追随',
        'Corpse Mangler': '碎尸',
        'Counterclock': '逆时针',
        'Cover to Cover': '前后涂抹',
        'Cursed Screech': '咒声',
        'Cyclone Crossing': '交叉气旋',
        'Cyclonic Ring': '旋风环',
        'Cycloswords Unsheathed': '风旋剑出鞘',
        'Cycloswords(?! Unsheathed)': '风旋剑',
        'Dark Dealing': '黑色一击',
        'Dark Flare': '黑暗核爆',
        'Dark II': '昏暗',
        'Dashing Cut': '滑斩',
        'Death Shroud': '魔力注入',
        'Deathly Ray': '灭亡射线',
        'Devour': '捕食',
        'Digested Juice': '大瘴气炮',
        'Diminutive Dualcast': '小小连续咏唱',
        'Discordance': '咆哮五重奏',
        'Disillusioning Swing': '猛烈挥打',
        'Dissipate': '毒素飞散',
        'Duology of Implements': '二连召唤·封印武器',
        'Elementary Chemistry': '元素整合',
        'Elementary Evocation': '元素创造',
        'Elementary Expansion': '元素展开',
        'Embrittling Blade': '石剑冲波',
        'Esoteric Instruction': '学习指令',
        'Explosion': '爆炸',
        'Extension': '接发',
        'False Spellblade Holy': '拟造魔法剑·神圣',
        'Far-flung Eruption': '远冲击波',
        '\\bFire II\\b': '烈炎',
        'Fire IV': '炽炎',
        'Fourfold Attack Order': '四连攻击命令',
        'Freezing Fugue': '冰柱赋格',
        'Fulgurous Fugue': '雷电赋格',
        'Garrote': '绞杀',
        'Graft': '植发',
        'Grave Mold': '墓霉',
        'Great Whirlwind': '大龙卷风',
        'Hail of Hellflares': '核爆雨',
        'heads appear': '头部出现',
        'heads return': '头部返回',
        'Heads Roll': '魔具展开',
        'heads rotate': '头部旋转',
        'Hellfire Fetch': '地狱火',
        'Hellish Breath': '炼狱吐息',
        'Hellward Bound': '烈火地狱冲',
        'Hissing Reprise': '定时诅咒',
        'Horizontal Rule': '草书',
        'Howling Darkness': '黑暗咆哮',
        'Hypothermal Combustion': '冰碎',
        'Iainuki': '居合斩',
        'Ice Burst': '放射冰',
        'Ice Cluster': '冰簇',
        'Implosion': '向心聚爆',
        'Inspirited Crosswinds': '十字斗气斩',
        'Inspirited Cyclone': '圆刃斗气斩',
        'Inspirited Hurricane': '风烈斗气斩',
        'Inspirited Impact': '精炼斗气弹',
        'Jump': '跳跃',
        'Knowledge Level 3 Flare': '知见3级核爆',
        'Knowledge Level 4 Holy': '知见4级神圣',
        'Knowledge Level 5 Death': '知见5级即死',
        'Knowledge Level Correction': '改写知见等级',
        'Leaping Lift': '跃进步法',
        'Left-Right Combination': '左右连续斩',
        'Left/Right Dual Cut': '左/右双重魔发斩',
        'Left/Right Martial Mystique': '左/右秘法剑',
        'Levin Ring': '环状放雷',
        'Light Prayer': '召唤光球',
        'Lightning Cluster': '雷簇',
        'Lilliputian Lyric': '小小旋律',
        'Made Magic': '释放魔力',
        'Magic Hammer': '魔法锤',
        'Malady': '瘴腐气',
        'Malicious Weave': '发牢',
        'Many-headed Breath': '多重吐息',
        'Marginalia': '涂写',
        'Necrohaze': '僵尸毒气',
        'Necrosurge': '昏暗奔流',
        'Nigh-drawn Eruption': '近冲击波',
        'Noxious Nectar': '分泌毒液',
        'Noxious Nector': '分泌毒液',
        'Occult Aero III': '魔暴风',
        'Occult Aero(?! III)': '魔疾风',
        'Occult Missile': '魔导弹',
        'Occult Stone II': '魔坚石',
        'Occult Tornado': '魔龙卷风',
        'Omni-elements': '元素控制',
        'Paincracker': '平原震裂',
        'Pierce': '戳地',
        'Plaincracker': '平原震裂',
        'Plumefall Trap': '散羽',
        'Poison Breath': '剧毒吐息',
        'Poison Heart': '毒液块',
        'Pollen Lure': '花粉飞散',
        'Predict': '预言',
        'Prime Knowledge Level Death': '知见质数即死',
        'Propulsive Prophecy': '飞翔指令',
        'Quad Rule': '交叉书写',
        'Queen\'s Orders': '合作指令',
        'Radiant Breath': '星光吐息',
        'Recharge': '魔力供给',
        'Reflective Coat': '反射外层',
        'Regurgitomato': '吐出番茄',
        'Regurgitonion': '吐出洋葱',
        'Reverse Polarity': '磁场转换',
        'Revert': '还原',
        'Right-Left Combination': '右左连续斩',
        'Right/Left Dual Cut': '右/左双重魔发斩',
        'Right/Left Martial Mystique': '右/左秘法剑',
        'Rise of the Fallen': '死灵召唤',
        'Romeo\'s Ballad': '爱之歌',
        'Rotten Onion': '洋葱瘴气',
        'Rotten Tomato': '番茄瘴气',
        'Roulette': '死亡轮盘',
        'Ruby Glow': '红宝石之光',
        'Ruby Reflection': '红宝石反射',
        'Rupture': '炸裂',
        'Rush': '突进',
        'Scarlet Thread': '真红射线',
        'Sealed Implements': '封印武器',
        'Self-Destruct': '自爆',
        'Severed Blizzard III': '魔具联动：冰封',
        'Severed Dark Current': '魔具联动：黑暗奔流',
        'Severed Fire III': '魔具联动：爆炎',
        'Severed Thunder III': '魔具联动：暴雷',
        'Shapeshifting Supercell': '变形超级单体',
        '\\bShock\\b': '放电',
        'Shockwave': '冲击波',
        'Shrill Peal': '刺耳叫声',
        'Side Gardening': '侧方鞭打',
        'Skydive': '天降',
        'Small for One': '集合！',
        'Snaking Necrobreath': '广域僵尸吐息',
        'Soar': '飞翔',
        'Sonic Howl': '音嚎',
        '\\bSpin\\b': '回转',
        'Spinebreaking Stampede': '凶神饿煞',
        'Spinning Inhale': '回转吸引',
        'Spinning Sweep': '旋击',
        'Splinter': '碎裂',
        'Starfall': '陨石',
        'Steelsbreath': '剑气冲击',
        'Storm\'s Breath': '风暴吐息',
        'Strong Wind': '烈风',
        'Stunning Sheen': '眩晕闪光',
        'Summon': '召唤',
        'Surgeswords Unsheathed': '强袭剑出鞘',
        'Sword Dance': '剑舞',
        'Sword Storm': '剑技风暴',
        'Swordpointe': '剑技爆发',
        'Tail to Claw': '凶尾利爪',
        'Tendon Ripper': '撕裂之风',
        'The First Song': '初始之歌',
        'The Last Song': '最后的歌曲',
        'Throwing Swords': '投剑',
        '\\bThunder II\\b': '震雷',
        'Thunder IV': '霹雷',
        'Thunderclap Concerto': '惊雷',
        'Thunderfrost Tempest': '雷霜暴风雨',
        'Tiny Blizzard III': '小小冰封',
        'Tiny Fire III': '小小爆炎',
        'Tiny Flare': '小小核爆',
        'Tiny Holy': '小小神圣',
        'Tiny Meteor': '小小陨石',
        'Tiny Quake III': '小小爆震',
        'Tiny Thunder III': '小小暴雷',
        'Tiny Warp': '小小异次元',
        'Tongue of Flame': '圆火',
        'Topaz Ray': '黄宝石射线',
        'Topaz Stones': '黄宝石',
        'Turnabout': '回旋',
        'Two Terrors': '双头恐惧',
        'Unbound Ink': '泼墨',
        'Unbowed Spirit': '斗气刃',
        'Vacuum Wave': '真空波',
        'Venom Eruption': '毒液喷发',
        'Venom Mist': '毒雾喷射',
        'Venom(?! Eruption| Mist)': '毒液',
        'Wind Blade': '烈风刃',
        'Wind Slash': '镰鼬之风',
        '--tell 1--': '--显现 1--',
        '--tell 2--': '--显现 2--',
        '--tell 3--': '--显现 3--',
        '--tell 4--': '--显现 4--',
        '--tell 5--': '--显现 5--',
        '--tell 6--': '--显现 6--',
        '--roll 1--': '--展开 1--',
        '--roll 2--': '--展开 2--',
        '--roll 3--': '--展开 3--',
        '--roll 4--': '--展开 4--',
      },
    },
    {
      'locale': 'tc',
      'missingTranslations': true,
      'replaceSync': {},
      'replaceText': {},
    },
    {
      'locale': 'ko',
      'missingTranslations': true,
      'replaceSync': {},
      'replaceText': {},
    },
  ],
};

export default triggerSet;
