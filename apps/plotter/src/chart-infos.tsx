import { useI18n } from './i18n';
import { useId } from 'react';
import type { CivilTime } from '@jaycee/calendar';
import type { ChartJu, FourPillars as Pillars } from '@jaycee/qimen-engine';
import { localDate, ChartMetadata, MetadataItem } from './chart-metadata';
import { chartTypes, FourPillars } from './chart-scales';

export interface ChartInfoSource {
  readonly id: string;
  readonly title: string;
  readonly pillars: Pillars;
  readonly time: CivilTime;
  readonly readings: readonly ChartJu[];
}

export function ChartInfos({ current, saved }: {
  readonly current: ChartInfoSource | undefined;
  readonly saved: readonly ChartInfoSource[];
}) {
  const { language, t } = useI18n();
  const headingId = useId();
  const showCurrent = current && (current.readings.length > 0 || !saved.length);
  const sources = showCurrent ? [current, ...saved] : saved;
  if (!sources.length) return null;

  return (
    <details className="chart-info panel-disclosure" aria-labelledby={headingId}>
      <summary><h2 id={headingId}>{t('Chart Infos')}</h2></summary>
      {sources.map((source) => {
        const isSaved = source !== current;
        const { localDateTime, timeZone, utcOffset } = source.time;
        const utcLabel = `UTC${utcOffset}`;
        return (
          <section className="chart-info-source" key={source.id} aria-label={source.title}>
            {(isSaved || saved.length > 0) && <h3>{source.title}</h3>}
            <div className="chart-info-group">
              <span className="chart-info-label">{t('Pillars')}</span>
              <dl className="chart-metadata" aria-label={t('Pillars')}><FourPillars pillars={source.pillars} /></dl>
            </div>
            <div className="chart-info-group">
              <span className="chart-info-label">{t('Settings')}</span>
              <dl className="chart-metadata" aria-label={t('Settings')}>
                {isSaved && <MetadataItem label={t('Date and time')} text={localDate(localDateTime.slice(0, 16).replace('T', ' '), language)} />}
                {source.readings.map((reading) => {
                  const label = chartTypes.find(({ id }) => id === reading.chartType)?.label;
                  const prefix = label && source.readings.length > 1 ? t(label) + (language === 'fr' ? ' · ' : ' ') : '';
                  return <ChartMetadata key={reading.chartType} reading={reading} prefix={prefix} />;
                })}
                <MetadataItem label={t('Time zone')} text={isSaved ? `${timeZone} · ${utcLabel}` : utcLabel} />
              </dl>
            </div>
          </section>
        );
      })}
    </details>
  );
}
