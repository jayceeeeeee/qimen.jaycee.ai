import { useId, useState } from 'react';
import { heavenlyStemNames, palaces, southUpPalaceRows } from '@jaycee/qimen-data';
import type { PalaceId } from '@jaycee/qimen-data';
import type { EarthPlate } from '@jaycee/qimen-engine';

const southUpPalaces = southUpPalaceRows.flat().map(
  (id) => palaces.find((palace) => palace.id === id)!,
);

export function PalaceChart({ earthPlate }: { readonly earthPlate: EarthPlate }) {
  const headingId = useId();
  const detailsId = useId();
  const [selectedId, select] = useState<PalaceId>('center');
  const selected = southUpPalaces.find(({ id }) => id === selectedId)!;
  const selectedStem = heavenlyStemNames[earthPlate[selectedId]];

  return (
    <section className="palace-chart" aria-labelledby={headingId}>
      <header className="chart-heading">
        <h2 id={headingId}>Earth plate</h2>
        <span lang="zh-Hant">地盤</span>
      </header>
      <div className="chart-layout">
        <div className="palace-board">
          <div className="compass-label">South</div>
          <div className="palace-grid">
            {southUpPalaces.map((palace) => {
              const stem = heavenlyStemNames[earthPlate[palace.id]];
              return (
                <button
                  type="button"
                  className="palace-tile"
                  key={palace.id}
                  aria-label={`Palace ${palace.luoShuNumber}, ${palace.englishName}, ${stem.pinyin}`}
                  aria-pressed={selectedId === palace.id}
                  aria-controls={detailsId}
                  onClick={() => select(palace.id)}
                >
                  <span className="palace-coordinate">
                    <span>{palace.direction === 'center' ? 'Center' : palace.direction}</span>
                    <span>{palace.luoShuNumber}</span>
                  </span>
                  <span className="palace-stem" lang="zh-Hant">{stem.chineseName}</span>
                  <span className="palace-pinyin">{stem.pinyin}</span>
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
            <div><dt>Element</dt><dd>{selected.element}</dd></div>
            {selected.trigram && <div><dt>Trigram</dt><dd>{selected.pinyin}</dd></div>}
            <div><dt>Earth stem</dt><dd><span lang="zh-Hant">{selectedStem.chineseName}</span> {selectedStem.pinyin}</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
