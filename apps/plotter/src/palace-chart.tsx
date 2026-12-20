import { type Translate, useI18n } from './i18n';
import { useId } from 'react';
import type { ReactNode } from 'react';
import type { EarthlyBranch } from '@jaycee/calendar';
import { deities, doors, elementNames, heavenlyStemNames, palaces, southUpPalaceRows, stars } from '@jaycee/qimen-data';
import type { PalaceId } from '@jaycee/qimen-data';
import { analysisMethods, methodIds, type AnalysisMethod } from './analysis-methods';
import {
  hebrewNames, interpretationLabels, interpretations, sefirotMapping, type Interpretation, type Sephirah,
} from '@jaycee/qimen-data/sefirot';
import { palaceConvergence, visibleSymbols } from './convergence';
import { branchPalaces } from '@jaycee/qimen-engine';
import type { PlateStem } from '@jaycee/qimen-engine';
import type { ChartOverlay } from './chart-layers';
import { capitalize } from './chart-metadata';
import { branches } from './chart-scales';

const southUpPalaces = southUpPalaceRows.flat().map(
  (id) => palaces.find((palace) => palace.id === id)!,
);

function StemSymbols({ stems }: { readonly stems: readonly PlateStem[] }) {
  const [mainStem, hostedStem] = stems;
  if (!mainStem) return null;
  const mainName = heavenlyStemNames[mainStem];

  return (
    <span className="palace-stem">
      <span className="palace-stem-glyph" lang="zh-Hant">
        {mainName.chineseName}
        {hostedStem && <sup className="palace-hosted-stem">{heavenlyStemNames[hostedStem].chineseName}</sup>}
      </span>
      <span className="palace-stem-name">{mainName.pinyin}</span>
    </span>
  );
}

function PalaceSymbol({ glyph, label, hosted }: {
  readonly glyph: string;
  readonly label: string;
  readonly hosted?: { readonly glyph: string; readonly label: string };
}) {
  return (
    <span className="palace-symbol">
      <span className="palace-symbol-glyph" lang="zh-Hant">
        {glyph}
        {hosted && <sup className="palace-hosted-star" title={hosted.label}>{hosted.glyph}</sup>}
      </span>
      <span>{label}</span>
    </span>
  );
}

function StemDetail({ id }: { readonly id: PlateStem }) {
  const { t } = useI18n();
  const { chineseName, pinyin, element } = heavenlyStemNames[id];
  return <><span lang="zh-Hant">{chineseName}</span> {pinyin} · {t(elementNames[element])}</>;
}

function BranchDetail({ id }: { readonly id: EarthlyBranch }) {
  const { t } = useI18n();
  const { chinese, animal } = branches[id];
  return <><span lang="zh-Hant">{chinese}</span> {id[0].toUpperCase() + id.slice(1)} {t(animal)}</>;
}

function HebrewName({ name }: { name: Sephirah }) {
  return <bdi lang="he" dir="rtl">{hebrewNames[name]}</bdi>;
}

function PalaceSephirah({ palaceId }: { palaceId: PalaceId }) {
  const { t } = useI18n();
  const name = sefirotMapping.palaces[palaceId];
  return <div><dt>{t('Sephirah')}</dt><dd>{name} <HebrewName name={name} /></dd></div>;
}

function SefiraInterpretations({ name, fields }: { name: Sephirah; fields: readonly Interpretation[] }) {
  const { t, language } = useI18n();
  const values = interpretations[name];
  return (
    <dl className="sefira-notes">
      {fields.map(field => (
        <div key={field}>
          <dt>{t(interpretationLabels[field])}</dt>
          <dd lang={language}>{values[field][language]}</dd>
        </div>
      ))}
    </dl>
  );
}

function PalaceConvergence({ id, palaceId, overlays, selectedMethods, selectedInterpretations }: {
  readonly selectedInterpretations: readonly Interpretation[];
  readonly selectedMethods: readonly AnalysisMethod[];
  readonly id: string;
  readonly palaceId: PalaceId;
  readonly overlays: readonly ChartOverlay[];
}) {
  const headingId = useId();
  const palace = southUpPalaces.find((entry) => entry.id === palaceId)!;
  const { language, t } = useI18n();
  const { rows, total, peak } = palaceConvergence(palaceId, overlays);
  const methods = methodIds.filter(id => selectedMethods.includes(id));
  return (
    <section className="palace-convergence" id={id} aria-labelledby={headingId} aria-live="polite">
      <header className="convergence-heading">
        <h2 id={headingId}>{t('Sefirot convergence')}</h2>
        <dl>
          <div><dt>{t('Palace')}</dt><dd>{palace.luoShuNumber} · {t(palace.englishName)}</dd></div>
          <PalaceSephirah palaceId={palaceId} />
        </dl>
      </header>
      <p className="convergence-summary">{language === 'fr'
        ? `Palais + ${total - 1} ${total === 2 ? 'symbole compté' : 'symboles comptés'}`
        : `${t('Palace')} + ${total - 1} ${total === 2 ? 'symbol' : 'symbols'} counted`}</p>
      <div className="sefira-list" data-methods={methods.length}>
        {methods.length > 0 && (
          <div className="sefira-headings">
            {methods.map(id => <span key={id}>{t(analysisMethods[id].label)}</span>)}
          </div>
        )}
        {rows.map(({ name, count }, index) => (
          <div className="sefira-row" key={name} data-peak={count === peak}>
            <span>{index + 1}. {name} <HebrewName name={name} /></span>
            <span className="sefira-track" aria-hidden="true">
              <span style={{ width: `${100 * count / total}%` }} />
            </span>
            <span className="sefira-count">{count}</span>
            {methods.length > 0 && (
              <div className="sefira-tags">
                {methods.map(id => {
                  const method = analysisMethods[id];
                  const tag = method.tags.get(name);
                  return tag ? (
                    <span key={id} title={t(method.label)} className="sefira-tag">
                      {'englishName' in tag ? t(tag.englishName) : tag.pinyin} <span lang="zh-Hant">{tag.chineseName}</span>
                    </span>
                  ) : (
                    <span key={id} className="sefira-tag missing">{t(method.missing)}</span>
                  );
                })}
              </div>
            )}
            {selectedInterpretations.length > 0 && (
              <SefiraInterpretations name={name} fields={selectedInterpretations} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function palaceDescription(overlay: ChartOverlay, id: PalaceId, t: Translate) {
  const { earthStem, heavenStems, starIds, doorId, deityId } = visibleSymbols(overlay, id);
  const heavenNames = heavenStems?.map((stem) => heavenlyStemNames[stem].pinyin).join(', ');
  const hostNote = id === overlay.heavenPlate.centerHostPalaceId ? t(', includes the stem from Center 5') : '';
  return [
    heavenStems && `${t('Heaven')} ${heavenNames || t('lodged with Grain')}${hostNote}.`,
    earthStem && `${t('Earth')} ${heavenlyStemNames[earthStem].pinyin}.`,
    starIds.length > 0 && `${t(starIds.length > 1 ? 'Stars' : 'Star')} ${starIds.map((star) => t(stars[star].englishName)).join(', ')}.`,
    doorId && `${t('Door')} ${t(doors[doorId].englishName)}.`,
    deityId && `${t('Deity')} ${t(deities[deityId].englishName)}.`,
  ].filter(Boolean).join(' ');
}

function PalaceSlots({ overlays, palaceId }: {
  readonly overlays: readonly ChartOverlay[];
  readonly palaceId: PalaceId;
}) {
  const { t } = useI18n();
  const placements = overlays.map((overlay) => {
    const { earthStem, heavenStems, starIds, doorId, deityId } = visibleSymbols(overlay, palaceId);
    const [mainStarId, hostedStarId] = starIds;
    const hostedStar = hostedStarId ? stars[hostedStarId] : undefined;
    return {
      chartType: overlay.chartType,
      source: overlay.source,
      heaven: heavenStems?.length ? <StemSymbols stems={heavenStems} /> : null,
      stars: mainStarId && (
        <PalaceSymbol
          glyph={stars[mainStarId].chineseName.slice(1)}
          label={t(stars[mainStarId].englishName)}
          {...(hostedStar && { hosted: { glyph: hostedStar.chineseName.slice(1), label: t(hostedStar.englishName) } })}
        />
      ),
      deity: deityId && <PalaceSymbol glyph={deities[deityId].glyph} label={t(deities[deityId].shortName)} />,
      earth: earthStem && <StemSymbols stems={[earthStem]} />,
      door: doorId && <PalaceSymbol glyph={doors[doorId].chineseName.slice(0, 1)} label={t(doors[doorId].englishName)} />,
    };
  });
  const slots = [
    { key: 'heaven', className: 'palace-layer palace-layer-heaven' },
    { key: 'stars', className: 'palace-stars' },
    { key: 'deity', className: 'palace-deity' },
    { key: 'earth', className: 'palace-layer palace-layer-earth' },
    { key: 'door', className: 'palace-door' },
  ] as const;
  return slots.map(({ key, className }) => {
    const entries = placements.flatMap(({ chartType, source, [key]: content }) =>
      content ? [{ chartType, source, content }] : [],
    );
    if (!entries.length) return null;
    return (
      <span className={className} key={key}>
        {overlays.length === 1 && !entries[0].source ? entries[0].content : entries.map(({ chartType, source, content }) => (
          <span className="palace-overlay-entry" key={source?.id ?? chartType} data-chart-type={chartType}>
            <small title={source?.name ?? t(capitalize(chartType))}>{source?.marker ?? t(capitalize(chartType))[0]}</small>
            {content}
          </span>
        ))}
      </span>
    );
  });
}

function PalaceLayerDetails({ overlay, palaceId }: { readonly overlay: ChartOverlay; readonly palaceId: PalaceId }) {
  const { t } = useI18n();
  const { earthPlate, heavenPlate, doorPlate } = overlay;
  const { earthStem, heavenStems, starIds, doorId, deityId } = visibleSymbols(overlay, palaceId);
  const centerHost = southUpPalaces.find(({ id }) => id === heavenPlate.centerHostPalaceId)!;
  const voidBranches = overlay.voidBranches.filter((branch) => branchPalaces[branch] === palaceId);
  return (
    <>
      {earthStem && (
        <div>
          <dt>{t('Earth stem')}</dt>
          <dd><StemDetail id={earthStem} />{earthStem === heavenPlate.xunHead.hiddenStem && t(' · Lead stem')}</dd>
        </div>
      )}
      {heavenStems && (
        <div className="palace-detail-wide">
          <dt>{t(palaceId === 'center'
            ? 'Center stem on the Heaven plate'
            : heavenStems.length > 1 ? 'Heaven stems' : 'Heaven stem')}</dt>
          {heavenStems.length
            ? heavenStems.map((id) => (
              <dd key={id}>
                <StemDetail id={id} />
                {id === earthPlate.center && t(' · From Center 5')}
              </dd>
            ))
            : <dd>{t('Lodged in palace')} {centerHost.luoShuNumber} · {t(centerHost.englishName)}</dd>}
        </div>
      )}
      {starIds.length > 0 && (
        <div className="palace-detail-wide">
          <dt>{t(starIds.length > 1 ? 'Stars' : 'Star')}</dt>
          {starIds.map((id) => (
            <dd key={id}>
              <span lang="zh-Hant">{stars[id].chineseName}</span> {t(stars[id].englishName)} <small>({stars[id].pinyin})</small>
              {id === heavenPlate.chiefStar.entityId && t(' · Lead star')}
              {stars[id].homePalaceId === 'center' && t(' · From Center 5')}
            </dd>
          ))}
        </div>
      )}
      {doorId && (
        <div>
          <dt>{t('Door')}</dt>
          <dd>
            <span lang="zh-Hant">{doors[doorId].chineseName}</span> {t(doors[doorId].englishName)}
            {doorPlate.chiefDoor.palaceId === palaceId && t(' · Envoy')}
          </dd>
        </div>
      )}
      {deityId && (
        <div>
          <dt>{t('Deity')}</dt>
          <dd><span lang="zh-Hant">{deities[deityId].chineseName}</span> {t(deities[deityId].englishName)}</dd>
        </div>
      )}
      {branchPalaces[overlay.horseBranch] === palaceId && (
        <div><dt>{t('Horse Star')} <span lang="zh-Hant">馬星</span></dt><dd><BranchDetail id={overlay.horseBranch} /></dd></div>
      )}
      {voidBranches.length > 0 && (
        <div>
          <dt>{t('Death & Emptiness')} <span lang="zh-Hant">空亡</span></dt>
          {voidBranches.map((id) => <dd key={id}><BranchDetail id={id} /></dd>)}
        </div>
      )}
    </>
  );
}

export function PalaceChart({
  overlays, headingAction, selectedId = 'center', onSelect, selectedMethods = [], selectedInterpretations = ['energy'],
}: {
  readonly selectedInterpretations?: readonly Interpretation[];
  readonly selectedMethods?: readonly AnalysisMethod[];
  readonly selectedId?: PalaceId;
  readonly onSelect?: (id: PalaceId) => void;
  readonly overlays: readonly ChartOverlay[];
  readonly headingAction?: ReactNode;
}) {
  const { t } = useI18n();
  const headingId = useId();
  const detailsId = useId();
  const convergenceId = useId();
  const selected = southUpPalaces.find(({ id }) => id === selectedId)!;
  const polarity = 'polarity' in selected ? selected.polarity : undefined;
  const describeSources = overlays.length > 1 || Boolean(overlays[0]?.source);

  return (
    <div className="palace-chart">
      <section aria-labelledby={headingId}>
        <header className="chart-heading">
          <div className="chart-heading-title">
            <h2 id={headingId}>{t('Nine palaces')}</h2>
            <span lang="zh-Hant">九宮</span>
          </div>
          {headingAction}
        </header>
        <div className="chart-layout">
          <div className="compass-label">{t('South')}</div>
          <div className="palace-grid">
            {southUpPalaces.map((palace) => {
              const label = [`${t('Palace')} ${palace.luoShuNumber}, ${t(palace.englishName)}.`];
              for (const overlay of overlays) {
                const description = palaceDescription(overlay, palace.id, t);
                if (description) label.push(describeSources ? `${overlay.source?.name ?? t(capitalize(overlay.chartType))}. ${description}` : description);
              }
              return (
                <button
                  type="button"
                  className="palace-tile"
                  data-element={palace.element}
                  data-palace={palace.id}
                  key={palace.id}
                  aria-label={label.join(' ')}
                  aria-pressed={selectedId === palace.id}
                  aria-controls={`${detailsId} ${convergenceId}`}
                  onClick={() => onSelect?.(palace.id)}
                >
                  <span className="palace-coordinate">
                    <span>{t(palace.direction === 'center' ? 'Center' : palace.direction)} · <span lang="zh-Hant">{palace.chineseName}</span></span>
                    <span>{palace.luoShuNumber}</span>
                  </span>
                  <PalaceSlots overlays={overlays} palaceId={palace.id} />
                </button>
              );
            })}
          </div>
          <div className="compass-label">{t('North')}</div>
          <aside className="palace-details" key={selectedId} id={detailsId} tabIndex={0} aria-labelledby={detailsId + '-title'} aria-live="polite">
            <h3 id={detailsId + '-title'}>{t(selected.englishName)} <span lang="zh-Hant">{selected.chineseName}</span></h3>
            <section className="palace-chart-details">
              <h4>{t('Palace')}</h4>
              <dl>
                <div><dt>Luo Shu</dt><dd>{selected.luoShuNumber}</dd></div>
                <div><dt>{t('Element')}</dt><dd>{polarity === 'yin' ? 'Yin ' : polarity === 'yang' ? 'Yang ' : ''}{t(elementNames[selected.element])}</dd></div>
                {selected.trigram && <div><dt>{t('Trigram')}</dt><dd>{selected.pinyin}</dd></div>}
                <PalaceSephirah palaceId={selectedId} />
              </dl>
            </section>
            {overlays.length === 1 && !describeSources && <dl><PalaceLayerDetails overlay={overlays[0]} palaceId={selectedId} /></dl>}
            {describeSources && overlays.map((overlay) => {
              const id = overlay.chartType;
              if (!palaceDescription(overlay, selectedId, t)) return null;
              return (
                <section className="palace-chart-details" key={overlay.source?.id ?? id}>
                  <h4>{overlay.source ? `${overlay.source.marker} · ${overlay.source.name}` : t(capitalize(id))}</h4>
                  <dl><PalaceLayerDetails overlay={overlay} palaceId={selectedId} /></dl>
                </section>
              );
            })}
          </aside>
        </div>
      </section>
      <PalaceConvergence id={convergenceId} palaceId={selectedId} overlays={overlays}
        selectedMethods={selectedMethods} selectedInterpretations={selectedInterpretations} />
    </div>
  );
}
