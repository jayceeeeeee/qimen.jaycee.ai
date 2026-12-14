import { useId } from 'react';
import type { ReactNode } from 'react';
import type { EarthlyBranch } from '@jaycee/calendar';
import { deities, doors, elementNames, heavenlyStemNames, palaces, southUpPalaceRows, stars } from '@jaycee/qimen-data';
import type { PalaceId } from '@jaycee/qimen-data';
import { sefirotMapping } from '@jaycee/qimen-data/sefirot';
import { palaceConvergence, visibleSymbols } from './convergence';
import { branchPalaces } from '@jaycee/qimen-engine';
import type { PlateStem } from '@jaycee/qimen-engine';
import type { ChartOverlay } from './chart-layers';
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
  const { chineseName, pinyin, element } = heavenlyStemNames[id];
  return <><span lang="zh-Hant">{chineseName}</span> {pinyin} · {elementNames[element]}</>;
}

function BranchDetail({ id }: { readonly id: EarthlyBranch }) {
  const { chinese, animal } = branches[id];
  return <><span lang="zh-Hant">{chinese}</span> {id[0].toUpperCase() + id.slice(1)} {animal}</>;
}

function PalaceConvergence({ palaceId, overlays }: { palaceId: PalaceId; overlays: readonly ChartOverlay[] }) {
  const { rows, total, peak } = palaceConvergence(palaceId, overlays);
  return (
    <section className="palace-convergence">
      <h4>Sefirot convergence</h4>
      <p className="convergence-summary">Palace + {total - 1} {total === 2 ? 'symbol' : 'symbols'} counted</p>
      {rows.map(({ name, count }, index) => (
        <div className="sefira-row" key={name} data-peak={count === peak}>
          <span>{index + 1}. {name}</span>
          <span className="sefira-track" aria-hidden="true">
            <span style={{ width: `${100 * count / total}%` }} />
          </span>
          <span>{count}</span>
        </div>
      ))}
    </section>
  );
}

function palaceDescription(overlay: ChartOverlay, id: PalaceId) {
  const { earthStem, heavenStems, starIds, doorId, deityId } = visibleSymbols(overlay, id);
  const heavenNames = heavenStems?.map((stem) => heavenlyStemNames[stem].pinyin).join(', ');
  const hostNote = id === overlay.heavenPlate.centerHostPalaceId ? ', includes the stem from Center 5' : '';
  return [
    heavenStems && `Heaven ${heavenNames || 'lodged with Grain'}${hostNote}.`,
    earthStem && `Earth ${heavenlyStemNames[earthStem].pinyin}.`,
    starIds.length > 0 && `${starIds.length > 1 ? 'Stars' : 'Star'} ${starIds.map((star) => stars[star].englishName).join(', ')}.`,
    doorId && `Door ${doors[doorId].englishName}.`,
    deityId && `Deity ${deities[deityId].englishName}.`,
  ].filter(Boolean).join(' ');
}

function PalaceSlots({ overlays, palaceId }: {
  readonly overlays: readonly ChartOverlay[];
  readonly palaceId: PalaceId;
}) {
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
          label={stars[mainStarId].englishName}
          {...(hostedStar && { hosted: { glyph: hostedStar.chineseName.slice(1), label: hostedStar.englishName } })}
        />
      ),
      deity: deityId && <PalaceSymbol glyph={deities[deityId].glyph} label={deities[deityId].shortName} />,
      earth: earthStem && <StemSymbols stems={[earthStem]} />,
      door: doorId && <PalaceSymbol glyph={doors[doorId].chineseName.slice(0, 1)} label={doors[doorId].englishName} />,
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
            <small title={source?.name ?? chartType}>{source?.marker ?? chartType[0].toUpperCase()}</small>
            {content}
          </span>
        ))}
      </span>
    );
  });
}

function PalaceLayerDetails({ overlay, palaceId }: { readonly overlay: ChartOverlay; readonly palaceId: PalaceId }) {
  const { earthPlate, heavenPlate, doorPlate } = overlay;
  const { earthStem, heavenStems, starIds, doorId, deityId } = visibleSymbols(overlay, palaceId);
  const centerHost = southUpPalaces.find(({ id }) => id === heavenPlate.centerHostPalaceId)!;
  const voidBranches = overlay.voidBranches.filter((branch) => branchPalaces[branch] === palaceId);
  return (
    <>
      {earthStem && (
        <div>
          <dt>Earth stem</dt>
          <dd><StemDetail id={earthStem} />{earthStem === heavenPlate.xunHead.hiddenStem && ' · Lead stem'}</dd>
        </div>
      )}
      {heavenStems && (
        <div className="palace-detail-wide">
          <dt>{palaceId === 'center'
            ? 'Center stem on the Heaven plate'
            : heavenStems.length > 1 ? 'Heaven stems' : 'Heaven stem'}</dt>
          {heavenStems.length
            ? heavenStems.map((id) => (
              <dd key={id}>
                <StemDetail id={id} />
                {id === earthPlate.center && ' · From Center 5'}
              </dd>
            ))
            : <dd>Lodged in palace {centerHost.luoShuNumber} · {centerHost.englishName}</dd>}
        </div>
      )}
      {starIds.length > 0 && (
        <div className="palace-detail-wide">
          <dt>{starIds.length > 1 ? 'Stars' : 'Star'}</dt>
          {starIds.map((id) => (
            <dd key={id}>
              <span lang="zh-Hant">{stars[id].chineseName}</span> {stars[id].englishName} <small>({stars[id].pinyin})</small>
              {id === heavenPlate.chiefStar.entityId && ' · Lead star'}
              {stars[id].homePalaceId === 'center' && ' · From Center 5'}
            </dd>
          ))}
        </div>
      )}
      {doorId && (
        <div>
          <dt>Door</dt>
          <dd>
            <span lang="zh-Hant">{doors[doorId].chineseName}</span> {doors[doorId].englishName}
            {doorPlate.chiefDoor.palaceId === palaceId && ' · Envoy'}
          </dd>
        </div>
      )}
      {deityId && (
        <div>
          <dt>Deity</dt>
          <dd><span lang="zh-Hant">{deities[deityId].chineseName}</span> {deities[deityId].englishName}</dd>
        </div>
      )}
      {branchPalaces[overlay.horseBranch] === palaceId && (
        <div><dt>Horse Star <span lang="zh-Hant">馬星</span></dt><dd><BranchDetail id={overlay.horseBranch} /></dd></div>
      )}
      {voidBranches.length > 0 && (
        <div>
          <dt>Death &amp; Emptiness <span lang="zh-Hant">空亡</span></dt>
          {voidBranches.map((id) => <dd key={id}><BranchDetail id={id} /></dd>)}
        </div>
      )}
    </>
  );
}

export function PalaceChart({ overlays, headingAction, selectedId = 'center', onSelect }: {
  readonly selectedId?: PalaceId;
  readonly onSelect?: (id: PalaceId) => void;
  readonly overlays: readonly ChartOverlay[];
  readonly headingAction?: ReactNode;
}) {
  const headingId = useId();
  const detailsId = useId();
  const selected = southUpPalaces.find(({ id }) => id === selectedId)!;
  const polarity = 'polarity' in selected ? selected.polarity : undefined;
  const describeSources = overlays.length > 1 || Boolean(overlays[0]?.source);

  return (
    <section className="palace-chart" aria-labelledby={headingId}>
      <header className="chart-heading">
        <div className="chart-heading-title">
          <h2 id={headingId}>Nine palaces</h2>
          <span lang="zh-Hant">九宮</span>
        </div>
        {headingAction}
      </header>
      <div className="chart-layout">
        <div className="chart-board-column">
          <div className="palace-board">
            <div className="compass-label">South</div>
            <div className="palace-grid">
              {southUpPalaces.map((palace) => {
                const label = [`Palace ${palace.luoShuNumber}, ${palace.englishName}.`];
                for (const overlay of overlays) {
                  const description = palaceDescription(overlay, palace.id);
                  if (description) label.push(describeSources ? `${overlay.source?.name ?? overlay.chartType}. ${description}` : description);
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
                    aria-controls={detailsId}
                    onClick={() => onSelect?.(palace.id)}
                  >
                    <span className="palace-coordinate">
                      <span>{palace.direction === 'center' ? 'Center' : palace.direction} · <span lang="zh-Hant">{palace.chineseName}</span></span>
                      <span>{palace.luoShuNumber}</span>
                    </span>
                    <PalaceSlots overlays={overlays} palaceId={palace.id} />
                  </button>
                );
              })}
            </div>
            <div className="compass-label">North</div>
          </div>
        </div>
        <aside className="palace-details" id={detailsId} aria-live="polite">
          <h3>{selected.englishName} <span lang="zh-Hant">{selected.chineseName}</span></h3>
          <PalaceConvergence palaceId={selectedId} overlays={overlays} />
          <section className="palace-chart-details">
            <h4>Palace</h4>
            <dl>
              <div><dt>Luo Shu</dt><dd>{selected.luoShuNumber}</dd></div>
              <div><dt>Element</dt><dd>{polarity === 'yin' ? 'Yin ' : polarity === 'yang' ? 'Yang ' : ''}{elementNames[selected.element]}</dd></div>
              {selected.trigram && <div><dt>Trigram</dt><dd>{selected.pinyin}</dd></div>}
              <div><dt>Sephirah</dt><dd>{sefirotMapping.palaces[selectedId]}</dd></div>
            </dl>
          </section>
          {overlays.length === 1 && !describeSources && <dl><PalaceLayerDetails overlay={overlays[0]} palaceId={selectedId} /></dl>}
          {describeSources && overlays.map((overlay) => {
            const id = overlay.chartType;
            if (!palaceDescription(overlay, selectedId)) return null;
            return (
              <section className="palace-chart-details" key={overlay.source?.id ?? id}>
                <h4>{overlay.source ? `${overlay.source.marker} · ${overlay.source.name}` : id[0].toUpperCase() + id.slice(1)}</h4>
                <dl><PalaceLayerDetails overlay={overlay} palaceId={selectedId} /></dl>
              </section>
            );
          })}
        </aside>
      </div>
    </section>
  );
}
