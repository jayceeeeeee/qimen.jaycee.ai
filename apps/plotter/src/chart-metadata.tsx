import { type Language, type Translate, useI18n } from './i18n';
import { calculateDoubleHourInterval, resolveCivilTime } from '@jaycee/calendar';
import type { SolarTermId } from '@jaycee/calendar';
import { defaultHourMethod } from '@jaycee/qimen-engine';
import type { ChartJu, Yuan } from '@jaycee/qimen-engine';

const termCharacters = {
  xiaohan: '小寒', dahan: '大寒', lichun: '立春', yushui: '雨水', jingzhe: '驚蟄', chunfen: '春分',
  qingming: '清明', guyu: '穀雨', lixia: '立夏', xiaoman: '小滿', mangzhong: '芒種', xiazhi: '夏至',
  xiaoshu: '小暑', dashu: '大暑', liqiu: '立秋', chushu: '處暑', bailu: '白露', qiufen: '秋分',
  hanlu: '寒露', shuangjiang: '霜降', lidong: '立冬', xiaoxue: '小雪', daxue: '大雪', dongzhi: '冬至',
} as const satisfies Record<SolarTermId, string>;

const yuanCharacters = { upper: '上元', middle: '中元', lower: '下元' } as const satisfies Record<Yuan, string>;
const juCharacters = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'] as const;

export function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function MetadataItem({ label, text, chinese }: {
  readonly label: string;
  readonly text: string;
  readonly chinese?: string;
}) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {chinese && <span className="metadata-chinese" lang="zh-Hant">{chinese}</span>}
        <span>{text}</span>
      </dd>
    </div>
  );
}

export function localDate(value: string, language: Language) {
  return language === 'fr' ? value.replace(/^(\d{4})-(\d{2})-(\d{2})/, '$3/$2/$1') : value;
}

function chartInterval(reading: ChartJu, language: Language, t: Translate) {
  const { calendar, chartType } = reading;
  if (chartType === 'hour') {
    const { start, end } = calculateDoubleHourInterval(calendar.civilTime);
    const [startDate, startClock] = start.split('T');
    const [endDate, endClock] = end.split('T');
    return `${startClock}–${endClock}${startDate === endDate ? '' : t(' (+1 day)')}`;
  }
  if (!reading.interval) return localDate(calendar.pillarDate, language);
  const { timeZone } = calendar.civilTime;
  return [reading.interval.start, reading.interval.end].map((instant) =>
    localDate(resolveCivilTime({ instant, timeZone }).localDateTime.replace(/T(\d{2}:\d{2}).*$/u, ' $1'), language),
  ).join(' – ');
}

export function ChartMetadata({ reading, prefix = '' }: { readonly reading: ChartJu; readonly prefix?: string }) {
  const { language, t } = useI18n();
  const { dun, ju, yuan, chartType } = reading;
  const juBasis = chartType === 'hour' ? reading.juBasis : undefined;
  const term = juBasis?.assignedTerm.id;
  const method = chartType === 'hour'
    ? reading.method.id === defaultHourMethod ? 'Zhi Run' : 'Chai Bu'
    : 'San Yuan';
  return (
    <>
      <MetadataItem label={`${prefix}Ju`} text={`${capitalize(dun)} Dun ${ju}`} chinese={`${dun === 'yin' ? '陰' : '陽'}遁${juCharacters[ju]}局`} />
      <MetadataItem label={`${prefix}Yuan`} text={t(capitalize(yuan)) + (juBasis?.intercalated ? t(' · Intercalated') : '')} chinese={yuanCharacters[yuan]} />
      {term && <MetadataItem label={`${prefix}${t('Solar term')}`} text={capitalize(term)} chinese={termCharacters[term]} />}
      <MetadataItem label={t(chartType === 'day' ? 'Chart date' : `${capitalize(chartType)} interval`)} text={chartInterval(reading, language, t)} />
      <MetadataItem label={`${prefix}${t('Method')}`} text={`${t('Rotating plate')} · ${method}`} />
    </>
  );
}
