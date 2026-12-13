import { useId } from 'react';
import type { CivilTime } from '@jaycee/calendar';
import type { ChartJu, FourPillars as Pillars } from '@jaycee/qimen-engine';
import { ChartMetadata, MetadataItem } from './chart-metadata';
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
  const headingId = useId();
  const showCurrent = current && (current.readings.length > 0 || !saved.length);
  const sources = showCurrent ? [current, ...saved] : saved;
  if (!sources.length) return null;

  return (
    <details className="chart-info panel-disclosure" aria-labelledby={headingId}>
      <summary><h2 id={headingId}>Chart Infos</h2></summary>
      {sources.map((source) => {
        const isSaved = source !== current;
        const { localDateTime, timeZone, utcOffset } = source.time;
        const utcLabel = `UTC${utcOffset}`;
        return (
          <section className="chart-info-source" key={source.id} aria-label={source.title}>
            {(isSaved || saved.length > 0) && <h3>{source.title}</h3>}
            <div className="chart-info-group">
              <span className="chart-info-label">Pillars</span>
              <dl className="chart-metadata" aria-label="Pillars"><FourPillars pillars={source.pillars} /></dl>
            </div>
            <div className="chart-info-group">
              <span className="chart-info-label">Settings</span>
              <dl className="chart-metadata" aria-label="Settings">
                {isSaved && <MetadataItem label="Date and time" text={localDateTime.slice(0, 16).replace('T', ' ')} />}
                {source.readings.map((reading) => {
                  const label = chartTypes.find(({ id }) => id === reading.chartType)?.label;
                  return <ChartMetadata key={reading.chartType} reading={reading} prefix={source.readings.length > 1 ? `${label} ` : ''} />;
                })}
                <MetadataItem label="Time zone" text={isSaved ? `${timeZone} · ${utcLabel}` : utcLabel} />
              </dl>
            </div>
          </section>
        );
      })}
    </details>
  );
}
