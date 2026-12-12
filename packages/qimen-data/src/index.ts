export type Element = 'water' | 'wood' | 'fire' | 'earth' | 'metal';
export const elementNames = {
  water: 'Water', wood: 'Wood', fire: 'Fire', earth: 'Earth', metal: 'Metal',
} as const satisfies Record<Element, string>;
export type LuoShuNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Direction = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'center';
export type TrigramId = 'kan' | 'kun' | 'zhen' | 'xun' | 'qian' | 'dui' | 'gen' | 'li';
export type PalaceId = 'north' | 'southwest' | 'east' | 'southeast' | 'center' | 'northwest' | 'west' | 'northeast' | 'south';
export type Sephirah = 'Hod' | 'Chesed' | 'Binah' | 'Kether' | 'Geburah' | 'Yesod' | 'Netzach' | 'Tiferet' | 'Chokmah';

export interface TraditionalEntity {
  readonly id: string;
  readonly chineseName: string;
  readonly pinyin: string;
  readonly englishName: string;
  readonly element: Element;
  readonly polarity?: 'yin' | 'yang';
  readonly traditionalMeaning?: string;
  readonly sourceUrls: readonly string[];
}

export interface Palace extends TraditionalEntity {
  readonly id: PalaceId;
  readonly luoShuNumber: LuoShuNumber;
  readonly direction: Direction;
  readonly trigram: TrigramId | null;
  readonly sephirah: Sephirah;
}

const sourceUrls = [
  'https://zh.wikisource.org/wiki/Page:Gujin_Tushu_Jicheng,_Volume_478_(1700-1725).djvu/101',
  'https://joeyyap.com/dlll209/FSA2024%20VIRTUAL%20ENCORE%20notes.pdf#page=3',
] as const;

// In the Jaycee framework Malkuth is the whole matrix and Da'at is outside it.
export const palaces = [
  { id: 'north', luoShuNumber: 1, direction: 'N', trigram: 'kan', element: 'water', chineseName: '坎', pinyin: 'Kǎn', englishName: 'North', sephirah: 'Hod', sourceUrls },
  { id: 'southwest', luoShuNumber: 2, direction: 'SW', trigram: 'kun', element: 'earth', chineseName: '坤', pinyin: 'Kūn', englishName: 'Southwest', sephirah: 'Chesed', sourceUrls },
  { id: 'east', luoShuNumber: 3, direction: 'E', trigram: 'zhen', element: 'wood', chineseName: '震', pinyin: 'Zhèn', englishName: 'East', sephirah: 'Binah', sourceUrls },
  { id: 'southeast', luoShuNumber: 4, direction: 'SE', trigram: 'xun', element: 'wood', chineseName: '巽', pinyin: 'Xùn', englishName: 'Southeast', sephirah: 'Kether', sourceUrls },
  { id: 'center', luoShuNumber: 5, direction: 'center', trigram: null, element: 'earth', chineseName: '中', pinyin: 'Zhōng', englishName: 'Center', sephirah: 'Geburah', sourceUrls },
  { id: 'northwest', luoShuNumber: 6, direction: 'NW', trigram: 'qian', element: 'metal', chineseName: '乾', pinyin: 'Qián', englishName: 'Northwest', sephirah: 'Yesod', sourceUrls },
  { id: 'west', luoShuNumber: 7, direction: 'W', trigram: 'dui', element: 'metal', chineseName: '兌', pinyin: 'Duì', englishName: 'West', sephirah: 'Netzach', sourceUrls },
  { id: 'northeast', luoShuNumber: 8, direction: 'NE', trigram: 'gen', element: 'earth', chineseName: '艮', pinyin: 'Gèn', englishName: 'Northeast', sephirah: 'Tiferet', sourceUrls },
  { id: 'south', luoShuNumber: 9, direction: 'S', trigram: 'li', element: 'fire', chineseName: '離', pinyin: 'Lí', englishName: 'South', sephirah: 'Chokmah', sourceUrls },
] as const satisfies readonly Palace[];

export const southUpPalaceRows = [
  ['southeast', 'south', 'southwest'],
  ['east', 'center', 'west'],
  ['northeast', 'north', 'northwest'],
] as const satisfies readonly (readonly PalaceId[])[];

export const heavenlyStemNames = {
  jia: { chineseName: '甲', pinyin: 'Jiǎ', element: 'wood' },
  yi: { chineseName: '乙', pinyin: 'Yǐ', element: 'wood' },
  bing: { chineseName: '丙', pinyin: 'Bǐng', element: 'fire' },
  ding: { chineseName: '丁', pinyin: 'Dīng', element: 'fire' },
  wu: { chineseName: '戊', pinyin: 'Wù', element: 'earth' },
  ji: { chineseName: '己', pinyin: 'Jǐ', element: 'earth' },
  geng: { chineseName: '庚', pinyin: 'Gēng', element: 'metal' },
  xin: { chineseName: '辛', pinyin: 'Xīn', element: 'metal' },
  ren: { chineseName: '壬', pinyin: 'Rén', element: 'water' },
  gui: { chineseName: '癸', pinyin: 'Guǐ', element: 'water' },
} as const satisfies Record<string, { chineseName: string; pinyin: string; element: Element }>;

export const stars = {
  'tian-peng': { chineseName: '天蓬', englishName: 'Grass', pinyin: 'Tiān Péng', homePalaceId: 'north' },
  'tian-rui': { chineseName: '天芮', englishName: 'Grain', pinyin: 'Tiān Ruì', homePalaceId: 'southwest' },
  'tian-chong': { chineseName: '天沖', englishName: 'Destructor', pinyin: 'Tiān Chōng', homePalaceId: 'east' },
  'tian-fu': { chineseName: '天輔', englishName: 'Assistant', pinyin: 'Tiān Fǔ', homePalaceId: 'southeast' },
  'tian-qin': { chineseName: '天禽', englishName: 'Bird', pinyin: 'Tiān Qín', homePalaceId: 'center' },
  'tian-xin': { chineseName: '天心', englishName: 'Heart', pinyin: 'Tiān Xīn', homePalaceId: 'northwest' },
  'tian-zhu': { chineseName: '天柱', englishName: 'Pillar', pinyin: 'Tiān Zhù', homePalaceId: 'west' },
  'tian-ren': { chineseName: '天任', englishName: 'Ambassador', pinyin: 'Tiān Rèn', homePalaceId: 'northeast' },
  'tian-ying': { chineseName: '天英', englishName: 'Hero', pinyin: 'Tiān Yīng', homePalaceId: 'south' },
} as const satisfies Record<string, {
  chineseName: string;
  englishName: string;
  pinyin: string;
  homePalaceId: PalaceId;
}>;

export type StarId = keyof typeof stars;

export const doors = {
  rest: { chineseName: '休門', englishName: 'Rest', homePalaceId: 'north' },
  life: { chineseName: '生門', englishName: 'Life', homePalaceId: 'northeast' },
  harm: { chineseName: '傷門', englishName: 'Harm', homePalaceId: 'east' },
  delusion: { chineseName: '杜門', englishName: 'Delusion', homePalaceId: 'southeast' },
  scenery: { chineseName: '景門', englishName: 'Scenery', homePalaceId: 'south' },
  death: { chineseName: '死門', englishName: 'Death', homePalaceId: 'southwest' },
  fear: { chineseName: '驚門', englishName: 'Fear', homePalaceId: 'west' },
  open: { chineseName: '開門', englishName: 'Open', homePalaceId: 'northwest' },
} as const satisfies Record<string, { chineseName: string; englishName: string; homePalaceId: PalaceId }>;

export type DoorId = keyof typeof doors;

export const deities = {
  chief: { chineseName: '直符', glyph: '符', englishName: 'Chief', shortName: 'Chief' },
  snake: { chineseName: '騰蛇', glyph: '蛇', englishName: 'Surging Snake', shortName: 'Snake' },
  moon: { chineseName: '太陰', glyph: '陰', englishName: 'Great Moon', shortName: 'Moon' },
  harmony: { chineseName: '六合', glyph: '合', englishName: 'Six Harmony', shortName: 'Harmony' },
  hook: { chineseName: '勾陳', glyph: '陳', englishName: 'Grappling Hook', shortName: 'Hook' },
  phoenix: { chineseName: '朱雀', glyph: '雀', englishName: 'Red Phoenix', shortName: 'Phoenix' },
  tiger: { chineseName: '白虎', glyph: '虎', englishName: 'White Tiger', shortName: 'Tiger' },
  tortoise: { chineseName: '玄武', glyph: '武', englishName: 'Black Tortoise', shortName: 'Tortoise' },
  'nine-earth': { chineseName: '九地', glyph: '地', englishName: 'Nine Earth', shortName: 'Earth' },
  'nine-heaven': { chineseName: '九天', glyph: '天', englishName: 'Nine Heaven', shortName: 'Heaven' },
} as const;

export type DeityId = keyof typeof deities;
