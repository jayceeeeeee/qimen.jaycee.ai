import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { calculateYearMonthPillars, sexagenaryPillar } from '@jaycee/calendar';
import { palaces } from '@jaycee/qimen-data';
import {
  calculateDeityPlate, calculateDoorPlate, calculateEarthPlate, calculateHeavenPlate, calculateHourJu, calculatePeriodLuckPlate,
} from '@jaycee/qimen-engine';
import type { Dun, EarthPlate, HeavenPlate } from '@jaycee/qimen-engine';
import type { Pillar } from '@jaycee/calendar';
import { PalaceChart } from '../apps/plotter/src/palace-chart';
import { ChartMetadata } from '../apps/plotter/src/chart-metadata';
import { FourPillars } from '../apps/plotter/src/chart-scales';

function renderChart({ earthPlate, heavenPlate, dun, hour }: {
  earthPlate: EarthPlate; heavenPlate: HeavenPlate; dun: Dun; hour: Pillar;
}) {
  return renderToStaticMarkup(createElement(PalaceChart, {
    earthPlate, heavenPlate,
    doorPlate: calculateDoorPlate(dun, hour, heavenPlate),
    deityPlate: calculateDeityPlate(dun, heavenPlate.chiefStar.palaceId),
    periodLuckPlate: calculatePeriodLuckPlate(palaces.find(({ id }) => earthPlate[id] === 'wu')!.luoShuNumber),
  }));
}

// Published rotating Palace fixtures use their stated Ju and hour pillar.
it.each([
  {
    name: 'Qimen Academy’s Yang 1 / Gui Wei',
    earthPlate: calculateEarthPlate({ dun: 'yang', ju: 1 }),
    hour: 19,
    stems: [['ding'], ['xin'], ['wu'], ['bing'], [], ['ji', 'ren'], ['yi'], ['gui'], ['geng']],
    starIds: [
      ['tian-zhu'], ['tian-fu'], ['tian-peng'], ['tian-ren'], [], ['tian-rui', 'tian-qin'],
      ['tian-ying'], ['tian-xin'], ['tian-chong'],
    ],
  },
  {
    name: 'Oracle East’s Yin 7 / Ji Wei',
    earthPlate: calculateEarthPlate({ dun: 'yin', ju: 7 }),
    hour: 55,
    stems: [['wu'], ['xin'], ['ding'], ['yi'], [], ['gui', 'geng'], ['bing'], ['ji'], ['ren']],
    starIds: [
      ['tian-zhu'], ['tian-fu'], ['tian-peng'], ['tian-ren'], [], ['tian-rui', 'tian-qin'],
      ['tian-ying'], ['tian-xin'], ['tian-chong'],
    ],
  },
])('matches $name across all nine palaces', ({ earthPlate, hour, stems, starIds }) => {
  const heaven = calculateHeavenPlate(earthPlate, sexagenaryPillar(hour));
  expect(palaces.map(({ id }) => heaven.palaces[id].heavenStems)).toEqual(stems);
  expect(palaces.map(({ id }) => heaven.palaces[id].starIds)).toEqual(starIds);
  expect(heaven.chiefStar).toEqual({ entityId: 'tian-rui', homePalaceId: 'southwest', palaceId: 'northwest' });
  expect(heaven.centerHostPalaceId).toBe('northwest');
});

it('uses each of the six concealed stems in Jia hours', () => {
  const earth = calculateEarthPlate({ dun: 'yang', ju: 1 });
  const hiddenStems = ['wu', 'ji', 'geng', 'xin', 'ren', 'gui'];
  for (const [index, hiddenStem] of hiddenStems.entries()) {
    const hour = sexagenaryPillar(index * 10);
    const heaven = calculateHeavenPlate(earth, hour);
    expect(heaven.xunHead).toEqual({ pillar: hour, hiddenStem });
    expect(heaven.palaces.north.heavenStems).toEqual(['wu']);
    expect(heaven.palaces.southwest.heavenStems).toEqual(['ji', 'ren']);
  }
});

it('rotates Tian Qin as chief when the Xun Shou starts in the center', () => {
  const earth = calculateEarthPlate({ dun: 'yang', ju: 5 });
  const heaven = calculateHeavenPlate(earth, sexagenaryPillar(1));
  expect(heaven.chiefStar).toEqual({ entityId: 'tian-qin', homePalaceId: 'center', palaceId: 'southeast' });
  expect(heaven.palaces.southeast).toEqual({ heavenStems: ['ding', 'wu'], starIds: ['tian-rui', 'tian-qin'] });
});

it('places the chief in Kun when the hour stem sits on Earth in the center', () => {
  const earth = calculateEarthPlate({ dun: 'yang', ju: 1 });
  const hour = sexagenaryPillar(8);
  const heaven = calculateHeavenPlate(earth, hour);
  expect(earth.center).toBe('ren');
  expect(heaven.chiefStar).toEqual({ entityId: 'tian-peng', homePalaceId: 'north', palaceId: 'southwest' });
  expect(heaven.palaces.center).toEqual({ heavenStems: [], starIds: [] });
  expect(heaven.centerHostPalaceId).toBe('east');
  const html = renderChart({ earthPlate: earth, heavenPlate: heaven, dun: 'yang', hour });
  expect(html).toContain('Palace 3, East. Heaven Jǐ, Rén, includes the stem from Center 5. Earth Gēng.');
  expect(html).toContain('Lodged in palace 3 · East');
  expect(html).toContain('<sup class="palace-hosted-stem">壬</sup>');
});

it('preserves all nine stems and stars for every hour in each Ju', () => {
  for (const dun of ['yin', 'yang'] as const) {
    for (const { luoShuNumber: ju } of palaces) {
      const earth = calculateEarthPlate({ dun, ju });
      for (let index = 0; index < 60; index += 1) {
        const heaven = calculateHeavenPlate(earth, sexagenaryPillar(index));
        const entries = Object.values(heaven.palaces);
        const stems = entries.flatMap((entry) => entry.heavenStems);
        const stars = entries.flatMap((entry) => entry.starIds);
        expect(stems).toHaveLength(9);
        expect(new Set(stems)).toEqual(new Set(Object.values(earth)));
        expect(stars).toHaveLength(9);
        expect(new Set(stars).size).toBe(9);
        expect(heaven.palaces[heaven.chiefStar.palaceId].starIds).toContain(heaven.chiefStar.entityId);
      }
    }
  }
});

it('updates the visible Heaven Plate across a double-hour while Earth stays put', () => {
  const chartAt = (localDateTime: string) => {
    const reading = calculateHourJu({
      chartType: 'hour',
      time: { localDateTime, timeZone: 'Asia/Hong_Kong' },
      calendar: { clock: 'civil', dayBoundary: 'midnight' },
    });
    const earthPlate = calculateEarthPlate(reading);
    const heavenPlate = calculateHeavenPlate(earthPlate, reading.calendar.hour);
    return { earthPlate, heavenPlate, dun: reading.dun, hour: reading.calendar.hour };
  };
  const before = chartAt('1998-06-16T12:59');
  const after = chartAt('1998-06-16T13:00');
  expect(after.earthPlate).toEqual(before.earthPlate);
  expect(after.heavenPlate.palaces).not.toEqual(before.heavenPlate.palaces);
  const html = renderChart(after);
  expect(html.match(/class="palace-tile"/g)).toHaveLength(9);
  expect(html.match(/class="palace-layer palace-layer-heaven"/g)).toHaveLength(8);
  expect(html.match(/class="palace-layer palace-layer-earth"/g)).toHaveLength(9);
  expect(html).toContain('>禽</span><span>Bird</span>');
});

it('matches the supplied December 12, 2026 07:32 UTC+1 chart across all nine palaces', () => {
  const reading = calculateHourJu({
    chartType: 'hour',
    time: { localDateTime: '2026-12-12T07:32', timeZone: 'Europe/Paris' },
    calendar: { clock: 'civil', dayBoundary: 'midnight' },
  });
  expect(reading).toMatchObject({
    dun: 'yin', ju: 1, yuan: 'lower',
    calendar: {
      civilTime: { utcOffset: '+01:00' },
      day: { stem: 'geng', branch: 'shen' },
      hour: { stem: 'geng', branch: 'chen' },
    },
    juBasis: { assignedTerm: { id: 'daxue' } },
  });

  const earthPlate = calculateEarthPlate(reading);
  const heavenPlate = calculateHeavenPlate(earthPlate, reading.calendar.hour);
  expect(palaces.map(({ id }) => earthPlate[id])).toEqual(['wu', 'yi', 'bing', 'ding', 'gui', 'ren', 'xin', 'geng', 'ji']);
  expect(palaces.map(({ id }) => heavenPlate.palaces[id].heavenStems)).toEqual([
    ['ding'], ['wu'], ['yi', 'gui'], ['xin'], [], ['bing'], ['geng'], ['ji'], ['ren'],
  ]);
  expect(palaces.map(({ id }) => heavenPlate.palaces[id].starIds[0])).toEqual([
    'tian-fu', 'tian-peng', 'tian-rui', 'tian-zhu', undefined, 'tian-chong', 'tian-ren', 'tian-ying', 'tian-xin',
  ]);
  expect(heavenPlate.centerHostPalaceId).toBe('east');
  expect(heavenPlate.xunHead).toMatchObject({ pillar: { stem: 'jia', branch: 'xu' }, hiddenStem: 'ji' });
  expect(heavenPlate.chiefStar).toMatchObject({ entityId: 'tian-ying', palaceId: 'northeast' });

  const doorPlate = calculateDoorPlate(reading.dun, reading.calendar.hour, heavenPlate);
  expect(palaces.map(({ id }) => doorPlate.palaces[id])).toEqual([
    'harm', 'open', 'scenery', 'death', null, 'life', 'rest', 'delusion', 'fear',
  ]);
  expect(doorPlate.chiefDoor).toEqual({ entityId: 'scenery', homePalaceId: 'south', palaceId: 'east' });
  const deityPlate = calculateDeityPlate(reading.dun, heavenPlate.chiefStar.palaceId);
  expect(palaces.map(({ id }) => deityPlate[id])).toEqual([
    'snake', 'tiger', 'nine-heaven', 'nine-earth', null, 'moon', 'harmony', 'chief', 'tortoise',
  ]);

  const html = renderChart({ earthPlate, heavenPlate, dun: reading.dun, hour: reading.calendar.hour });
  expect(html).toContain('>輔</span><span>Assistant</span>');
  expect(html).toContain('乙<sup class="palace-hosted-stem">癸</sup>');
  expect(html.match(/class="palace-door"/g)).toHaveLength(8);
  expect(html.match(/class="palace-deity"/g)).toHaveLength(8);
  expect(html).toContain('Door Scenery. Deity Nine Heaven.');
  expect(html).toContain('Star Assistant.');
  expect(html).toContain('Stars Grain, Bird.');
  expect(html).toContain('<dt>Earth stem</dt><dd><span lang="zh-Hant">癸</span> Guǐ · Water');

  const metadata = renderToStaticMarkup(createElement(ChartMetadata, { reading }));
  expect(metadata).toContain('陰遁一局</span><span>Yin Dun 1');
  expect(metadata).toContain('下元</span><span>Lower');
  expect(metadata).toContain('大雪</span><span>Daxue');
  expect(metadata).toContain('<dt>Hour interval</dt><dd><span>07:00–09:00</span>');
  const { civilTime, day, hour } = reading.calendar;
  const pillars = { ...calculateYearMonthPillars(civilTime.instant), day, hour };
  const pillarCards = renderToStaticMarkup(createElement(FourPillars, { pillars, active: 'hour' }));
  expect(pillarCards).toContain('丙午</span><span class="pillar-name">Bing Wu');
  expect(pillarCards).toContain('Bing Wu</span><span class="pillar-translation">Fire Horse');
  expect(pillarCards).toContain('庚子</span><span class="pillar-name">Geng Zi');
  expect(pillarCards).toContain('庚申</span><span class="pillar-name">Geng Shen');
  expect(pillarCards).toContain('data-active="true"><dt>Hour</dt>');
  expect(pillarCards).toContain('庚辰</span><span class="pillar-name">Geng Chen');
  expect(pillarCards).toContain('Geng Chen</span><span class="pillar-translation">Metal Dragon');
});

it('matches the published Joey Yap Yang 6 Gui Wei board for doors and deities', () => {
  const hour = sexagenaryPillar(19);
  const earth = calculateEarthPlate({ dun: 'yang', ju: 6 });
  const heaven = calculateHeavenPlate(earth, hour);
  const doorPlate = calculateDoorPlate('yang', hour, heaven);
  expect(doorPlate.chiefDoor).toEqual({ entityId: 'fear', homePalaceId: 'west', palaceId: 'west' });
  expect(palaces.map(({ id }) => doorPlate.palaces[id])).toEqual([
    'rest', 'death', 'harm', 'delusion', null, 'open', 'fear', 'life', 'scenery',
  ]);
  const deityPlate = calculateDeityPlate('yang', heaven.chiefStar.palaceId);
  expect(palaces.map(({ id }) => deityPlate[id])).toEqual([
    'harmony', 'chief', 'phoenix', 'nine-earth', null, 'moon', 'snake', 'hook', 'nine-heaven',
  ]);
});

it('counts through Center 5 and hosts a chief door landing there in Kun', () => {
  const hour = sexagenaryPillar(4);
  const earth = calculateEarthPlate({ dun: 'yang', ju: 1 });
  const heaven = calculateHeavenPlate(earth, hour);
  const doorPlate = calculateDoorPlate('yang', hour, heaven);
  expect(doorPlate.chiefDoor).toEqual({ entityId: 'rest', homePalaceId: 'north', palaceId: 'southwest' });
  expect(doorPlate.palaces.southwest).toBe('rest');
  expect(doorPlate.palaces.center).toBeNull();
});
