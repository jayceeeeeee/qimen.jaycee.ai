import { useId, useState } from 'react';
import { deities, doors, elementNames, heavenlyStemNames, palaces, southUpPalaceRows, stars } from '@jaycee/qimen-data';
import type { PalaceId } from '@jaycee/qimen-data';
import type { DeityPlate, DoorPlate, EarthPlate, HeavenPlate, PeriodLuckPlate, PlateStem } from '@jaycee/qimen-engine';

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

function PalaceSymbol({ glyph, label }: { readonly glyph: string; readonly label: string }) {
  return (
    <span className="palace-symbol">
      <span className="palace-symbol-glyph" lang="zh-Hant">{glyph}</span>
      <span>{label}</span>
    </span>
  );
}

function StemDetail({ id }: { readonly id: PlateStem }) {
  const { chineseName, pinyin, element } = heavenlyStemNames[id];
  return <><span lang="zh-Hant">{chineseName}</span> {pinyin} · {elementNames[element]}</>;
}

export function PalaceChart({ earthPlate, heavenPlate, doorPlate, deityPlate, periodLuckPlate }: {
  readonly earthPlate: EarthPlate;
  readonly heavenPlate: HeavenPlate;
  readonly doorPlate: DoorPlate;
  readonly deityPlate: DeityPlate;
  readonly periodLuckPlate: PeriodLuckPlate;
}) {
  const headingId = useId();
  const detailsId = useId();
  const [selectedId, select] = useState<PalaceId>('center');
  const selected = southUpPalaces.find(({ id }) => id === selectedId)!;
  const selectedHeaven = heavenPlate.palaces[selectedId];
  const selectedDoorId = doorPlate.palaces[selectedId];
  const selectedDeityId = deityPlate[selectedId];
  const centerHost = southUpPalaces.find(({ id }) => id === heavenPlate.centerHostPalaceId)!;

  return (
    <section className="palace-chart" aria-labelledby={headingId}>
      <header className="chart-heading">
        <h2 id={headingId}>Nine palaces</h2>
        <span lang="zh-Hant">九宮</span>
      </header>
      <div className="chart-layout">
        <div className="palace-board">
          <div className="compass-label">South</div>
          <div className="palace-grid">
            {southUpPalaces.map((palace) => {
              const stem = heavenlyStemNames[earthPlate[palace.id]];
              const { heavenStems, starIds } = heavenPlate.palaces[palace.id];
              const heavenNames = heavenStems.map((id) => heavenlyStemNames[id].pinyin).join(', ');
              const isCenterHost = palace.id === heavenPlate.centerHostPalaceId;
              const starNames = starIds.map((id) => stars[id].englishName).join(', ');
              const starLabel = starIds.length > 1 ? 'Stars' : 'Star';
              const doorId = doorPlate.palaces[palace.id];
              const deityId = deityPlate[palace.id];
              const door = doorId && doors[doorId];
              const deity = deityId && deities[deityId];
              const periodLuck = palace.id === 'center' ? undefined : periodLuckPlate[palace.id];
              return (
                <button
                  type="button"
                  className="palace-tile"
                  data-element={palace.element}
                  data-palace={palace.id}
                  key={palace.id}
                  aria-label={`Palace ${palace.luoShuNumber}, ${palace.englishName}. Heaven ${heavenNames || 'lodged with Grain'}${isCenterHost ? ', includes the stem from Center 5' : ''}. Earth ${stem.pinyin}.${starNames ? ` ${starLabel} ${starNames}.` : ''}${door ? ` Door ${door.englishName}.` : ''}${deity ? ` Deity ${deity.englishName}.` : ''}${periodLuck ? ` Period Luck ${periodLuck}.` : ''}`}
                  aria-pressed={selectedId === palace.id}
                  aria-controls={detailsId}
                  onClick={() => select(palace.id)}
                >
                  <span className="palace-coordinate">
                    <span>{palace.direction === 'center' ? 'Center' : palace.direction} · <span lang="zh-Hant">{palace.chineseName}</span></span>
                    <span>{palace.luoShuNumber}</span>
                  </span>
                  {heavenStems.length > 0 && (
                    <span className="palace-layer palace-layer-heaven">
                      <StemSymbols stems={heavenStems} />
                    </span>
                  )}
                  {starIds.length > 0 && (
                    <span className="palace-stars">
                      {starIds.map((id) => (
                        <PalaceSymbol key={id} glyph={stars[id].chineseName.slice(1)} label={stars[id].englishName} />
                      ))}
                    </span>
                  )}
                  {deity && (
                    <span className="palace-deity">
                      <PalaceSymbol glyph={deity.glyph} label={deity.shortName} />
                    </span>
                  )}
                  <span className="palace-layer palace-layer-earth">
                    <StemSymbols stems={[earthPlate[palace.id]]} />
                  </span>
                  {door && (
                    <span className="palace-door">
                      <PalaceSymbol glyph={door.chineseName.slice(0, 1)} label={door.englishName} />
                    </span>
                  )}
                  {periodLuck && <span className="palace-period-luck" title="Period Luck Plate 元星">{periodLuck}</span>}
                </button>
              );
            })}
          </div>
          <div className="compass-label">North</div>
        </div>
        <aside className="palace-details" id={detailsId} aria-live="polite">
          <h3>{selected.englishName} <span lang="zh-Hant">{selected.chineseName}</span></h3>
          <dl>
            <div><dt>Luo Shu</dt><dd>{selected.luoShuNumber}</dd></div>
            <div><dt>Palace element</dt><dd>{elementNames[selected.element]}</dd></div>
            {selected.trigram && <div><dt>Trigram</dt><dd>{selected.pinyin}</dd></div>}
            <div><dt>Sephirah</dt><dd>{selected.sephirah}</dd></div>
            <div><dt>Period Luck Plate <span lang="zh-Hant">元星</span></dt><dd>{periodLuckPlate[selectedId]}</dd></div>
            <div><dt>Earth stem</dt><dd><StemDetail id={earthPlate[selectedId]} /></dd></div>
            <div className="palace-detail-wide">
              <dt>{selectedId === 'center'
                ? 'Center stem on the Heaven plate'
                : selectedHeaven.heavenStems.length > 1 ? 'Heaven stems' : 'Heaven stem'}</dt>
              {selectedHeaven.heavenStems.length
                ? selectedHeaven.heavenStems.map((id) => (
                  <dd key={id}>
                    <StemDetail id={id} />
                    {id === earthPlate.center && ' · From Center 5'}
                  </dd>
                ))
                : <dd>Lodged in palace {centerHost.luoShuNumber} · {centerHost.englishName}</dd>}
            </div>
            {selectedHeaven.starIds.length > 0 && (
              <div className="palace-detail-wide">
                <dt>{selectedHeaven.starIds.length > 1 ? 'Stars' : 'Star'}</dt>
                {selectedHeaven.starIds.map((id) => (
                  <dd key={id}>
                    <span lang="zh-Hant">{stars[id].chineseName}</span> {stars[id].englishName} <small>({stars[id].pinyin})</small>
                    {id === heavenPlate.chiefStar.entityId && ' · Chief'}
                  </dd>
                ))}
              </div>
            )}
            {selectedDoorId && (
              <div>
                <dt>{doorPlate.chiefDoor.palaceId === selectedId ? 'Chief door' : 'Door'}</dt>
                <dd><span lang="zh-Hant">{doors[selectedDoorId].chineseName}</span> {doors[selectedDoorId].englishName}</dd>
              </div>
            )}
            {selectedDeityId && (
              <div>
                <dt>Deity</dt>
                <dd><span lang="zh-Hant">{deities[selectedDeityId].chineseName}</span> {deities[selectedDeityId].englishName}</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
    </section>
  );
}
