export type Element = 'water' | 'wood' | 'fire' | 'earth' | 'metal';
export type LuoShuNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Direction = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'center';
export type TrigramId = 'kan' | 'kun' | 'zhen' | 'xun' | 'qian' | 'dui' | 'gen' | 'li';
export type PalaceId = 'north' | 'southwest' | 'east' | 'southeast' | 'center' | 'northwest' | 'west' | 'northeast' | 'south';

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
}

const sourceUrls = [
  'https://zh.wikisource.org/wiki/Page:Gujin_Tushu_Jicheng,_Volume_478_(1700-1725).djvu/101',
  'https://joeyyap.com/dlll209/FSA2024%20VIRTUAL%20ENCORE%20notes.pdf#page=3',
] as const;

export const palaces = [
  { id: 'north', luoShuNumber: 1, direction: 'N', trigram: 'kan', element: 'water', chineseName: '坎', pinyin: 'Kǎn', englishName: 'North', sourceUrls },
  { id: 'southwest', luoShuNumber: 2, direction: 'SW', trigram: 'kun', element: 'earth', chineseName: '坤', pinyin: 'Kūn', englishName: 'Southwest', sourceUrls },
  { id: 'east', luoShuNumber: 3, direction: 'E', trigram: 'zhen', element: 'wood', chineseName: '震', pinyin: 'Zhèn', englishName: 'East', sourceUrls },
  { id: 'southeast', luoShuNumber: 4, direction: 'SE', trigram: 'xun', element: 'wood', chineseName: '巽', pinyin: 'Xùn', englishName: 'Southeast', sourceUrls },
  { id: 'center', luoShuNumber: 5, direction: 'center', trigram: null, element: 'earth', chineseName: '中', pinyin: 'Zhōng', englishName: 'Center', sourceUrls },
  { id: 'northwest', luoShuNumber: 6, direction: 'NW', trigram: 'qian', element: 'metal', chineseName: '乾', pinyin: 'Qián', englishName: 'Northwest', sourceUrls },
  { id: 'west', luoShuNumber: 7, direction: 'W', trigram: 'dui', element: 'metal', chineseName: '兌', pinyin: 'Duì', englishName: 'West', sourceUrls },
  { id: 'northeast', luoShuNumber: 8, direction: 'NE', trigram: 'gen', element: 'earth', chineseName: '艮', pinyin: 'Gèn', englishName: 'Northeast', sourceUrls },
  { id: 'south', luoShuNumber: 9, direction: 'S', trigram: 'li', element: 'fire', chineseName: '離', pinyin: 'Lí', englishName: 'South', sourceUrls },
] as const satisfies readonly Palace[];

export const southUpPalaceRows = [
  ['southeast', 'south', 'southwest'],
  ['east', 'center', 'west'],
  ['northeast', 'north', 'northwest'],
] as const satisfies readonly (readonly PalaceId[])[];

export const heavenlyStemNames = {
  jia: { chineseName: '甲', pinyin: 'Jiǎ' },
  yi: { chineseName: '乙', pinyin: 'Yǐ' },
  bing: { chineseName: '丙', pinyin: 'Bǐng' },
  ding: { chineseName: '丁', pinyin: 'Dīng' },
  wu: { chineseName: '戊', pinyin: 'Wù' },
  ji: { chineseName: '己', pinyin: 'Jǐ' },
  geng: { chineseName: '庚', pinyin: 'Gēng' },
  xin: { chineseName: '辛', pinyin: 'Xīn' },
  ren: { chineseName: '壬', pinyin: 'Rén' },
  gui: { chineseName: '癸', pinyin: 'Guǐ' },
} as const;
