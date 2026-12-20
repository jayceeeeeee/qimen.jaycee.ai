import type { DeityId, DoorId, heavenlyStemNames, PalaceId, StarId } from './index';
export * from './sefirot-interpretations';

// Data Dao Sefirot.md
export const sefirot = [
  'Kether', 'Chokmah', 'Binah', 'Chesed', 'Geburah',
  'Tipharet', 'Netzach', 'Hod', 'Yesod', 'Malkuth',
] as const;
export type Sephirah = typeof sefirot[number];

export const sefirotMapping = {
  palaces: {
    southeast: 'Kether',
    south: 'Chokmah',
    east: 'Binah',
    southwest: 'Chesed',
    center: 'Geburah',
    northeast: 'Tipharet',
    west: 'Netzach',
    north: 'Hod',
    northwest: 'Yesod',
  },
  stems: {
    xin: 'Kether',
    geng: 'Chokmah',
    jia: 'Binah',
    ding: 'Chesed',
    wu: 'Geburah',
    yi: 'Tipharet',
    bing: 'Netzach',
    ren: 'Hod',
    gui: 'Yesod',
    ji: 'Malkuth',
  },
  stars: {
    'tian-fu': 'Kether',
    'tian-ying': 'Chokmah',
    'tian-chong': 'Binah',
    'tian-rui': 'Chesed',
    'tian-qin': 'Geburah',
    'tian-ren': 'Tipharet',
    'tian-zhu': 'Netzach',
    'tian-peng': 'Hod',
    'tian-xin': 'Yesod',
  },
  doors: {
    delusion: 'Kether',
    scenery: 'Chokmah',
    harm: 'Binah',
    death: 'Chesed',
    life: 'Tipharet',
    fear: 'Netzach',
    rest: 'Hod',
    open: 'Yesod',
  },
  deities: {
    chief: 'Kether',
    'nine-heaven': 'Chokmah',
    moon: 'Binah',
    phoenix: 'Chesed',
    hook: 'Geburah',
    harmony: 'Tipharet',
    tiger: 'Netzach',
    'nine-earth': 'Hod',
    tortoise: 'Yesod',
    snake: 'Malkuth',
  },
} as const satisfies {
  palaces: Record<PalaceId, Sephirah>;
  stems: Record<keyof typeof heavenlyStemNames, Sephirah>;
  stars: Record<StarId, Sephirah>;
  doors: Record<DoorId, Sephirah>;
  deities: Record<DeityId, Sephirah>;
};
