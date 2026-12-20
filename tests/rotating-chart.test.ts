import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { resolveCivilTime, sexagenaryPillar, solarTermsForYear } from '@jaycee/calendar';
import { palaces, southUpPalaceRows } from '@jaycee/qimen-data';
import { branchPalaces, calculateChartMarkers, calculatePeriodLuckPlate, calculateRotatingChart } from '@jaycee/qimen-engine';
import type { ChartType, RotatingChartInput } from '@jaycee/qimen-engine';
import { hebrewNames, interpretationKeys, sefirotMapping } from '@jaycee/qimen-data/sefirot';
import { palaceConvergence } from '../apps/plotter/src/convergence';
import { PalaceChart } from '../apps/plotter/src/palace-chart';
import { ChartInfos } from '../apps/plotter/src/chart-infos';
import { LanguageContext } from '../apps/plotter/src/i18n';
import { initialLayerSelection, LayerPicker } from '../apps/plotter/src/chart-layers';

const calendar = { clock: 'civil', dayBoundary: 'midnight' } as const;
const timeZone = 'Asia/Hong_Kong';

it('renders French chart labels, compass points and accessible descriptions', () => {
  const reading = chart('hour', '2026-12-12T07:32');
  const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: 'fr' },
    createElement(LayerPicker, {
      selection: initialLayerSelection, onChange: () => {}, onDisplay: () => {},
    }),
    createElement(ChartInfos, {
      current: { id: 'default', title: 'Par défaut', time: reading.structure.calendar.civilTime,
        pillars: reading.pillars, readings: [reading.structure] }, saved: [],
    }),
    createElement(PalaceChart, { overlays: [
      { ...reading, chartType: 'hour', layers: initialLayerSelection.hour },
    ] }),
  ));
  for (const label of ['Neuf palais', 'Palais 7, Ouest', 'SO ·', 'Convergence des séfirot',
    'Tout afficher', 'Heure Tronc du Ciel', 'Terme solaire', 'Plateau tournant', 'Étoiles']) {
    expect(html).toContain(label);
  }
  expect(html).not.toMatch(/Heaven|Earth|North|South|West|Door|Deity|Settings|Pillars|Sign in/);
});

it('groups Qi Men details and Sefirot in one chart for each palace', () => {
  const labels = ['Water', 'Yin Earth', 'Yang Wood', 'Yin Wood', 'Earth', 'Yang Metal', 'Yin Metal', 'Yang Earth', 'Fire'];
  for (const { id, luoShuNumber } of palaces) {
    const html = renderToStaticMarkup(createElement(PalaceChart, { overlays: [], selectedId: id }));
    const [qiMen, convergence] = html.split('</aside></div></section>');
    expect(qiMen).toContain('<div class="palace-chart"><section');
    expect(convergence).toMatch(/^<section class="palace-convergence"/);
    expect(qiMen).toContain('<h4>Palace</h4>');
    expect(qiMen).not.toContain('Sefirot convergence');
    expect(convergence).toContain('Sefirot convergence');
    const name = sefirotMapping.palaces[id];
    const sephirah = `<dt>Sephirah</dt><dd>${name} <bdi lang="he" dir="rtl">${hebrewNames[name]}</bdi></dd>`;
    expect(qiMen.split('<aside')[1]).toContain(sephirah);
    expect(convergence).toContain(sephirah);
    expect(html).toContain(`<dt>Element</dt><dd>${labels[luoShuNumber - 1]}</dd>`);
  }
});

it('counts the palace once across live and saved layers, ignoring hidden symbols', () => {
  const reading = chart('hour', '2026-12-12T07:32');
  const live = {
    ...reading, chartType: 'hour', layers: ['doors'],
    doorPlate: { ...reading.doorPlate, palaces: { ...reading.doorPlate.palaces, east: 'harm' } },
  } as const;
  const saved = {
    ...reading, chartType: 'day', layers: ['stars'],
    source: { id: 'saved', name: 'Reference', marker: 'S1' },
    heavenPlate: { ...reading.heavenPlate, palaces: {
      ...reading.heavenPlate.palaces, east: { heavenStems: ['ji'], starIds: ['tian-chong'] },
    } },
  } as const;
  const result = palaceConvergence('east', [live, saved]);
  expect(result.total).toBe(3);
  expect(result.rows).toHaveLength(10);
  expect(result.rows[2]).toEqual({ name: 'Binah', count: 3 });
  expect(palaceConvergence('east', []).total).toBe(1);
});

it('shows hosted symbols but excludes them from convergence and the gauge total', () => {
  const overlay = { ...chart('hour', '2026-12-12T07:32'), chartType: 'hour', layers: ['stars', 'heaven'] } as const;
  const host = overlay.heavenPlate.centerHostPalaceId;
  const result = palaceConvergence(host, [overlay]);
  expect(result.total).toBe(3);
  const expected = [sefirotMapping.palaces[host], sefirotMapping.stems[overlay.earthPlate.southwest], sefirotMapping.stars['tian-rui']];
  for (const { name, count } of result.rows) {
    expect(count).toBe(expected.filter(value => value === name).length);
  }
  expect(palaceConvergence('center', [overlay]).total).toBe(1);
  expect(palaceConvergence('center', [{ ...overlay, layers: ['earth'] }]).total).toBe(2);
  const html = renderToStaticMarkup(createElement(PalaceChart, { overlays: [overlay], selectedId: host }));
  expect(html.match(/From Center 5/g)).toHaveLength(2);
  expect(html).toContain('Palace + 2 symbols counted');
  expect(html.match(/class="sefira-row"/g)).toHaveLength(10);
  expect(html).toContain('1. Kether');
  expect(html).toContain('10. Malkuth');
});

it('shows chart info for each displayed source in its own local time and zone', () => {
  const live = chart('hour', '2026-12-12T07:32');
  const saved = calculateRotatingChart({
    chartType: 'day', time: { localDateTime: '2027-02-07T08:00', timeZone: 'Europe/Paris' }, calendar,
  });
  const html = renderToStaticMarkup(createElement(ChartInfos, {
    current: { id: 'default', title: 'Default', time: live.structure.calendar.civilTime, pillars: live.pillars, readings: [live.structure] },
    saved: [{ id: 'saved', title: 'S1 · Reference · Day', time: saved.structure.calendar.civilTime, pillars: saved.pillars, readings: [saved.structure] }],
  }));
  const [liveInfo, savedInfo] = html.split('<section class="chart-info-source" aria-label="S1');
  expect(liveInfo).toContain('UTC+08:00');
  expect(savedInfo).toContain('2027-02-07 08:00');
  expect(savedInfo).toContain('Europe/Paris · UTC+01:00');
  expect(savedInfo).toContain('Yang Dun 9');
  expect(savedInfo).toContain('Ding Si');
});

it('matches the Horse Star and void branches on the published 7 February 2027 Day chart', () => {
  const result = chart('day', '2027-02-07T08:00');
  expect(result.horseBranch).toBe('hai');
  expect(result.voidBranches).toEqual(['zi', 'chou']);
  expect(branchPalaces[result.horseBranch]).toBe('northwest');
  expect(result.voidBranches.map((branch) => branchPalaces[branch])).toEqual(['north', 'northeast']);
});

it('keeps both void branches when they share one palace', () => {
  const { voidBranches } = calculateChartMarkers(sexagenaryPillar(0));
  expect(voidBranches).toEqual(['xu', 'hai']);
  expect(voidBranches.map((branch) => branchPalaces[branch])).toEqual(['northwest', 'northwest']);
});

function chart(chartType: ChartType, localDateTime: string) {
  return calculateRotatingChart({ chartType, time: { localDateTime, timeZone }, calendar });
}

// Joey Yap's Nov–Dec QiMen resource charts, pp. 6, 8 and 10.
it.each([
  ['2026-12-07', 'yin', 9, 'lower', 'tian-fu'],
  ['2026-12-13', 'yin', 3, 'lower', 'tian-zhu'],
  ['2027-02-07', 'yang', 9, 'upper', 'tian-qin'],
])('plots the published Day chart for %s throughout the local day', (date, dun, ju, yuan, chiefStar) => {
  const morning = chart('day', `${date}T00:00`);
  const evening = chart('day', `${date}T23:59`);
  expect(morning.structure).toMatchObject({ dun, ju, yuan });
  expect(morning.heavenPlate.chiefStar.entityId).toBe(chiefStar);
  expect(evening.heavenPlate).toEqual(morning.heavenPlate);
  expect(evening.doorPlate).toEqual(morning.doorPlate);
  expect(evening.deityPlate).toEqual(morning.deityPlate);
});

it('changes Day cycles on the local date of the term crossing', () => {
  const { instant } = solarTermsForYear(2026).find(({ id }) => id === 'dongzhi')!;
  const date = resolveCivilTime({ instant, timeZone }).localDateTime.split('T')[0];
  const before = resolveCivilTime({
    instant: new Date(Date.parse(instant) - 86_400_000).toISOString(), timeZone,
  }).localDateTime.split('T')[0];
  expect(chart('day', `${before}T23:59`).structure).toMatchObject({ dun: 'yin', yuan: 'lower' });
  expect(chart('day', `${date}T00:00`).structure).toMatchObject({ dun: 'yang', yuan: 'upper' });
});

// Joey Yap's Month Charts gives Ding Hai Year as Yin 4 and Ren Chen Year as Yin 7.
it.each([
  ['1986-07-01T12:00', 1],
  ['2007-07-01T12:00', 4],
  ['2012-02-05T12:00', 7],
])('selects the Month structure for %s', (date, ju) => {
  expect(chart('month', date).structure).toMatchObject({ dun: 'yin', ju });
});

it('matches the Month worked example for 5 February 2012', () => {
  const result = chart('month', '2012-02-05T12:00');
  expect(result.pillars.month).toMatchObject({ stem: 'ren', branch: 'yin' });
  expect(result.heavenPlate.chiefStar).toMatchObject({ entityId: 'tian-fu', palaceId: 'east' });
  expect(result.doorPlate.palaces.southwest).toBe('delusion');
  expect(result.deityPlate.east).toBe('chief');
});

it.each([
  [1864, 'upper', 1], [1924, 'middle', 4], [1984, 'lower', 7], [2044, 'upper', 1],
])('uses the 180-year San Yuan cycle for the Year chart in %i', (year, yuan, ju) => {
  const result = chart('year', `${year}-06-01T12:00`);
  expect(result.structure).toMatchObject({ dun: 'yin', ju, yuan });
  expect(result.pillars.year.cycleIndex).toBe(0);
  expect(result.heavenPlate.xunHead.pillar.cycleIndex).toBe(0);
});

it.each([['month', 'jingzhe'], ['year', 'lichun']] as const)(
  'changes the %s chart at the exact %s crossing',
  (chartType, term) => {
    const { instant } = solarTermsForYear(2044).find(({ id }) => id === term)!;
    const priorInstant = new Date(Date.parse(instant) - 1).toISOString();
    const plot = (at: string) => calculateRotatingChart({ chartType, time: { instant: at, timeZone }, calendar });
    const before = plot(priorInstant);
    const after = plot(instant);
    expect(after.pillars[chartType]).not.toEqual(before.pillars[chartType]);
    expect(before.structure).toMatchObject({ interval: { end: instant } });
    expect(after.structure).toMatchObject({ interval: { start: instant } });
    if (chartType === 'year') {
      expect(before.structure.ju).toBe(7);
      expect(after.structure.ju).toBe(1);
    }
  },
);

it.each([
  [1, [6, 7, 8, 9, 1, 2, 3, 4, 5]],
  [2, [7, 8, 9, 1, 2, 3, 4, 5, 6]],
  [3, [8, 9, 1, 2, 3, 4, 5, 6, 7]],
  [4, [9, 1, 2, 3, 4, 5, 6, 7, 8]],
  [5, [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  [6, [2, 3, 4, 5, 6, 7, 8, 9, 1]],
  [7, [3, 4, 5, 6, 7, 8, 9, 1, 2]],
  [8, [4, 5, 6, 7, 8, 9, 1, 2, 3]],
  [9, [5, 6, 7, 8, 9, 1, 2, 3, 4]],
] as const)('calculates Period Luck for all nine palace IDs at Ju %i', (ju, expected) => {
  const plate = calculatePeriodLuckPlate(ju);
  expect(palaces.map(({ id }) => plate[id])).toEqual(expected);
});

it('matches the specified south-up Ju 8 grid', () => {
  const plate = calculatePeriodLuckPlate(8);
  expect(southUpPalaceRows.map((row) => row.map((id) => plate[id])))
    .toEqual([[7, 3, 5], [6, 8, 1], [2, 4, 9]]);
});

it('preserves the Sephirot while plotting different dates, methods and chart types', () => {
  const time = { localDateTime: '2026-12-12T07:32', timeZone };
  const inputs: RotatingChartInput[] = [
    { chartType: 'hour', time, calendar },
    { chartType: 'hour', time, calendar, method: 'chaibu-rotating' },
    { chartType: 'day', time: { localDateTime: '2027-02-07T12:00', timeZone }, calendar },
    { chartType: 'month', time, calendar },
    { chartType: 'year', time, calendar },
  ];
  const expected = ['Hod', 'Chesed', 'Binah', 'Kether', 'Geburah', 'Yesod', 'Netzach', 'Tipharet', 'Chokmah'];
  const juValues = new Set<number>();
  for (const input of inputs) {
    const result = calculateRotatingChart(input);
    juValues.add(result.structure.ju);
    expect(palaces.map(({ id }) => sefirotMapping.palaces[id])).toEqual(expected);
    const overlay = { ...result, chartType: input.chartType, layers: initialLayerSelection.hour };
    const html = renderToStaticMarkup(createElement(PalaceChart, { overlays: [overlay] }));
    const [board, details] = html.split('<aside');
    expect(html).not.toMatch(/Period Luck|元星/u);
    expect(board).not.toContain('Geburah');
    expect(details).toContain('<dt>Sephirah</dt><dd>Geburah <bdi lang="he" dir="rtl">גְּבוּרָה</bdi></dd>');
    expect(result.periodLuckPlate.center).toBe(result.structure.ju);
  }
  expect(juValues.size).toBeGreaterThan(1);
});

it('offers five independent layer controls per chart and previews future layers', () => {
  const html = renderToStaticMarkup(createElement(LayerPicker, {
    selection: initialLayerSelection, onChange: () => {}, onDisplay: () => {},
  }));
  expect(html).toContain('<details class="layer-picker panel-disclosure"');
  expect(html).not.toMatch(/<details[^>]*\bopen=/u);
  expect(html.match(/>Display all<\/button>/g)).toHaveLength(4);
  expect(html.match(/>Display nothing<\/button>/g)).toHaveLength(4);
  expect(html).toContain('class="layer-strip"');
  expect(html).not.toContain('<table');
  expect(html.match(/<input type="checkbox" aria-label="(?:Hour|Day|Month|Year) [^"]*"/g)).toHaveLength(20);
  expect(html.match(/checked=""/g)).toHaveLength(5);
  expect(html).toMatch(/<input type="checkbox" disabled=""\/>Seven Star Path/u);
});

it('shows Jaycee interpretations alongside Qi Men tags without changing the scores', () => {
  const render = (fields: typeof interpretationKeys) => renderToStaticMarkup(createElement(PalaceChart, {
    overlays: [], selectedMethods: ['doors'], selectedInterpretations: fields,
  }));
  const html = render(interpretationKeys);
  const rows = html.split('class="sefira-row"').slice(1);
  expect(rows).toHaveLength(10);
  expect(rows[0]).toContain('כֶּתֶר');
  expect(rows[0]).toContain('Everything');
  expect(rows[0]).toContain('What problem has been identified?');
  expect(rows[0]).toContain('<dt>Feng Shui</dt><dd lang="en">Identity</dd>');
  expect(rows[4]).toContain('No door');
  expect(rows[4]).toContain('Dao ☯️');
  expect(rows[8]).toContain('Music, Live, Study, Live Diffusion');
  expect(rows[9]).toContain('מַלְכוּת');
  expect(rows[9]).toContain('Something');
  expect(rows[9]).toContain('Earth 🌍');
  expect(rows[9]).toContain('Physical body / Feet');
  expect(rows[9]).toContain('<dd lang="en">Entire square</dd>');
  expect(rows[9]).toContain('Creation &amp; Material achievement');
  expect(rows[9]).toContain('What has actually been accomplished?');
  expect(rows[9]).toContain('Voice, Country, The Creator, Videos');
  const plain = render([]);
  expect(plain).not.toContain('sefira-notes');
  expect(html.match(/class="sefira-count">\d+/g)).toEqual(plain.match(/class="sefira-count">\d+/g));
});

it('renders all seven interpretations in French for the ten Sefirot', () => {
  const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: 'fr' },
    createElement(PalaceChart, { overlays: [], selectedInterpretations: interpretationKeys }),
  ));
  expect(html.match(/<dd lang="fr">/g)).toHaveLength(70);
  expect(html).not.toMatch(/Ba Zhai|Fu Wei|Wu Gui|Grounding|Everything|Source Code|Something/);
  expect(html).toContain('Ancrage BaZi');
  expect(html).toContain('☴ Vent 🌬️');
  expect(html).toContain('Dao ☯️');
  expect(html).toContain('Conquérir le monde');
  expect(html).toContain('Code source, menu principal, conquête, inspiration');
  expect(html).toContain('Corps physique / Pieds');
  expect(html).toContain('Création &amp; Réalisation matérielle');
  expect(html).toContain('Qu&#x27;est-ce qui a été concrètement réalisé ?');
  const fengShui = [...html.matchAll(/<dt>Feng Shui<\/dt><dd lang="fr">([^<]+)<\/dd>/g)];
  expect(fengShui.map(match => match[1])).toEqual([
    'Identité', 'Esprit', 'Création', 'Aventure', 'Centre', 'Santé', 'Épreuves', 'Charme', 'Connexion', 'Carré entier',
  ]);
});

it('labels each Sefirot score with its deity only during invocation', () => {
  const plain = renderToStaticMarkup(createElement(PalaceChart, { overlays: [] }));
  expect(plain).not.toContain('sefira-tag');
  const html = renderToStaticMarkup(createElement(PalaceChart, {
    overlays: [], selectedMethods: ['deity-invocation'],
  }));
  const tags = html.split('class="sefira-tag">').slice(1);
  expect(tags.map(tag => tag.split('</span></span>')[0].replace('<span lang="zh-Hant">', ''))).toEqual([
    'Chief 直符', 'Nine Heaven 九天', 'Great Moon 太陰', 'Red Phoenix 朱雀', 'Grappling Hook 勾陳',
    'Six Harmony 六合', 'White Tiger 白虎', 'Nine Earth 九地', 'Black Tortoise 玄武', 'Surging Snake 騰蛇',
  ]);
});

it('keeps all ten scores and marks missing tags for each selected method', () => {
  const html = renderToStaticMarkup(createElement(PalaceChart, {
    overlays: [], selectedMethods: ['stars', 'stems', 'doors', 'deity-invocation'],
  }));
  const rows = html.split('class="sefira-row"').slice(1);
  expect(rows).toHaveLength(10);
  for (const row of rows) expect(row.match(/class="sefira-tag[ "]/g)).toHaveLength(4);
  expect(html.match(/class="sefira-tag missing"/g)).toHaveLength(3);
  expect(rows[4]).toContain('data-peak="true"');
  expect(rows[4]).toMatch(/Geburah.*Grappling Hook.*No door.*Bird.*戊/);
  expect(rows[9]).toMatch(/Malkuth.*Surging Snake.*No door.*No star.*己/);
});

it('shows only the checked methods even for a missing door', () => {
  const html = renderToStaticMarkup(createElement(PalaceChart, { overlays: [], selectedMethods: ['doors'] }));
  expect(html.match(/class="sefira-tag"/g)).toHaveLength(8);
  expect(html.match(/No door/g)).toHaveLength(2);
  expect(html).not.toContain('No star');
  expect(html).toContain('Life <span lang="zh-Hant">生門');
});

it('superposes only the selected layers of each timeframe', () => {
  const date = '2026-12-12T07:32';
  const html = renderToStaticMarkup(createElement(PalaceChart, { overlays: [
    { ...chart('hour', date), chartType: 'hour', layers: ['earth'] },
    { ...chart('day', date), chartType: 'day', layers: ['doors'] },
  ] }));
  const [board, details] = html.split('<aside');
  expect(board.match(/data-chart-type="hour"/g)).toHaveLength(9);
  expect(board.match(/data-chart-type="day"/g)).toHaveLength(8);
  expect(board).not.toContain('palace-stars');
  expect(board).not.toContain('palace-deity');
  expect(board).not.toContain('palace-layer-heaven');
  expect(details).toContain('<h4>Hour</h4>');
  expect(details).toContain('<dt>Earth stem</dt>');
  expect(details.split('</aside>')[0]).not.toContain('Sefirot convergence');
  expect(details).not.toContain('Center stem on the Heaven plate');
});

it('distinguishes two birth profiles that both use Hour placement', () => {
  const first = chart('hour', '1993-03-11T09:00');
  const second = chart('hour', '1996-07-14T16:30');
  const html = renderToStaticMarkup(createElement(PalaceChart, { overlays: [
    { ...first, chartType: 'hour', layers: ['earth'], source: { id: 'one', name: 'First profile', marker: 'D1' } },
    { ...second, chartType: 'hour', layers: ['earth'], source: { id: 'two', name: 'Second profile', marker: 'D2' } },
  ] }));
  expect(html.match(/title="First profile">D1/g)).toHaveLength(9);
  expect(html.match(/title="Second profile">D2/g)).toHaveLength(9);
  expect(html).toContain('<h4>D1 · First profile</h4>');
  expect(html).toContain('<h4>D2 · Second profile</h4>');
});
