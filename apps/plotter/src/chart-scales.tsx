import { useI18n } from './i18n';
import type { EarthlyBranch } from '@jaycee/calendar';
import { elementNames, heavenlyStemNames } from '@jaycee/qimen-data';
import type { FourPillars as Pillars } from '@jaycee/qimen-engine';
import { MetadataItem } from './chart-metadata';

const pillarsOrder = [
  { id: 'year', label: 'Year' },
  { id: 'month', label: 'Month' },
  { id: 'day', label: 'Day' },
  { id: 'hour', label: 'Hour' },
] as const;
export const chartTypes = [...pillarsOrder].reverse();

export const branches = {
  zi: { chinese: '子', animal: 'Rat' }, chou: { chinese: '丑', animal: 'Ox' },
  yin: { chinese: '寅', animal: 'Tiger' }, mao: { chinese: '卯', animal: 'Rabbit' },
  chen: { chinese: '辰', animal: 'Dragon' }, si: { chinese: '巳', animal: 'Snake' },
  wu: { chinese: '午', animal: 'Horse' }, wei: { chinese: '未', animal: 'Goat' },
  shen: { chinese: '申', animal: 'Monkey' }, you: { chinese: '酉', animal: 'Rooster' },
  xu: { chinese: '戌', animal: 'Dog' }, hai: { chinese: '亥', animal: 'Pig' },
} as const satisfies Record<EarthlyBranch, { chinese: string; animal: string }>;

export function FourPillars({ pillars }: { readonly pillars: Pillars }) {
  const { language, t } = useI18n();
  return pillarsOrder.map(({ id, label }) => {
    const pillar = pillars[id];
    const stem = heavenlyStemNames[pillar.stem];
    const branch = branches[pillar.branch];
    const pinyin = [pillar.stem, pillar.branch].map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');
    const element = t(elementNames[stem.element]);
    const animal = t(branch.animal);
    const description = language === 'fr'
      ? `${animal} ${stem.element === 'water' ? 'd’' : 'de '}${element.toLowerCase()}`
      : `${element} ${animal}`;
    return (
      <MetadataItem key={id} label={t(label)} chinese={stem.chineseName + branch.chinese} text={`${pinyin} · ${description}`} />
    );
  });
}
