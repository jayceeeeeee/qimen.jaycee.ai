import { calculateDoubleHourInterval } from '@jaycee/calendar';
import type { SolarTermId } from '@jaycee/calendar';
import type { HourJu, Yuan } from '@jaycee/qimen-engine';

const termCharacters = {
  xiaohan: '小寒', dahan: '大寒', lichun: '立春', yushui: '雨水', jingzhe: '驚蟄', chunfen: '春分',
  qingming: '清明', guyu: '穀雨', lixia: '立夏', xiaoman: '小滿', mangzhong: '芒種', xiazhi: '夏至',
  xiaoshu: '小暑', dashu: '大暑', liqiu: '立秋', chushu: '處暑', bailu: '白露', qiufen: '秋分',
  hanlu: '寒露', shuangjiang: '霜降', lidong: '立冬', xiaoxue: '小雪', daxue: '大雪', dongzhi: '冬至',
} as const satisfies Record<SolarTermId, string>;

const yuanCharacters = { upper: '上元', middle: '中元', lower: '下元' } as const satisfies Record<Yuan, string>;
const juCharacters = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'] as const;

function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function MetadataItem({ label, text, chinese }: {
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

export function ChartMetadata({ reading }: { readonly reading: HourJu }) {
  const { dun, ju, yuan, juBasis, calendar } = reading;
  const term = juBasis.assignedTerm.id;
  const { start, end } = calculateDoubleHourInterval(calendar.civilTime);
  const [startDate, startClock] = start.split('T');
  const [endDate, endClock] = end.split('T');
  const interval = `${startClock}–${endClock}${startDate === endDate ? '' : ' (+1 day)'}`;
  return (
    <dl className="chart-metadata">
      <MetadataItem label="Ju" text={`${capitalize(dun)} Dun ${ju}`} chinese={`${dun === 'yin' ? '陰' : '陽'}遁${juCharacters[ju]}局`} />
      <MetadataItem label="Yuan" text={capitalize(yuan) + (juBasis.intercalated ? ' · Intercalated' : '')} chinese={yuanCharacters[yuan]} />
      <MetadataItem label="Solar term" text={capitalize(term)} chinese={termCharacters[term]} />
      <MetadataItem label="Time zone" text={`UTC${calendar.civilTime.utcOffset}`} />
      <MetadataItem label="Hour interval" text={interval} />
    </dl>
  );
}
