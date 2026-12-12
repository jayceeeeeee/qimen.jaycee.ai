import { useId } from 'react';
import type { EarthlyBranch, Pillar } from '@jaycee/calendar';
import { elementNames, heavenlyStemNames } from '@jaycee/qimen-data';

const pillarsOrder = [
  { id: 'year', label: 'Year', chinese: '年' },
  { id: 'month', label: 'Month', chinese: '月' },
  { id: 'day', label: 'Day', chinese: '日' },
  { id: 'hour', label: 'Hour', chinese: '時' },
] as const;
const chartOrder = [...pillarsOrder].reverse();
export type ChartScale = typeof pillarsOrder[number]['id'];
export type Pillars = Readonly<Record<ChartScale, Pillar>>;

const branches = {
  zi: { chinese: '子', animal: 'Rat' }, chou: { chinese: '丑', animal: 'Ox' },
  yin: { chinese: '寅', animal: 'Tiger' }, mao: { chinese: '卯', animal: 'Rabbit' },
  chen: { chinese: '辰', animal: 'Dragon' }, si: { chinese: '巳', animal: 'Snake' },
  wu: { chinese: '午', animal: 'Horse' }, wei: { chinese: '未', animal: 'Goat' },
  shen: { chinese: '申', animal: 'Monkey' }, you: { chinese: '酉', animal: 'Rooster' },
  xu: { chinese: '戌', animal: 'Dog' }, hai: { chinese: '亥', animal: 'Pig' },
} as const satisfies Record<EarthlyBranch, { chinese: string; animal: string }>;

export function ChartTypePicker({ active, select }: {
  readonly active: ChartScale;
  readonly select: (id: ChartScale) => void;
}) {
  return (
    <div className="chart-type-picker" role="group" aria-label="Chart type">
      {chartOrder.map(({ id, label, chinese }) => (
        <button type="button" key={id} aria-pressed={id === active} onClick={() => select(id)}>
          <span>{label}</span>
          <span lang="zh-Hant">{chinese}</span>
        </button>
      ))}
    </div>
  );
}

export function FourPillars({ pillars, active }: { readonly pillars: Pillars; readonly active: ChartScale }) {
  const headingId = useId();
  return (
    <section className="four-pillars" aria-labelledby={headingId}>
      <h2 id={headingId}>Four pillars <span lang="zh-Hant">四柱</span></h2>
      <dl className="pillar-cards">
        {pillarsOrder.map(({ id, label }) => {
          const pillar = pillars[id];
          const stem = heavenlyStemNames[pillar.stem];
          const branch = branches[pillar.branch];
          const pinyin = [pillar.stem, pillar.branch].map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');
          return (
            <div className="pillar-card" data-active={id === active} key={id}>
              <dt>{label}</dt>
              <dd>
                <span className="pillar-glyphs" lang="zh-Hant">{stem.chineseName}{branch.chinese}</span>
                <span className="pillar-name">{pinyin}</span>
                <span className="pillar-translation">{elementNames[stem.element]} {branch.animal}</span>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
