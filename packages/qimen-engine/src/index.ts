import type { CivilTimeInput, DayBoundary, DayHourPillars, EarthlyBranch, HeavenlyStem, Pillar, SolarTerm } from '@jaycee/calendar';
import type { LuoShuNumber, PalaceId } from '@jaycee/qimen-data';
import type { defaultHourMethod } from './hour-ju';

export { calculateHourJu, defaultHourMethod } from './hour-ju';
export { calculateEarthPlate } from './earth-plate';
export type { EarthPlate } from './earth-plate';
export type HourMethod = typeof defaultHourMethod;
export type Yuan = 'upper' | 'middle' | 'lower';
export type Dun = 'yin' | 'yang';
export type PlateStem = Exclude<HeavenlyStem, 'jia'>;

export interface QiMenInput {
  readonly chartType: 'hour';
  readonly time: CivilTimeInput;
  readonly method?: HourMethod;
  readonly calendar: {
    readonly dayBoundary: DayBoundary;
    readonly clock: 'civil';
  };
}

export interface PalaceAssignment {
  readonly palaceId: PalaceId;
  readonly earthStem: PlateStem;
  readonly heavenStems: readonly PlateStem[];
  readonly starIds: readonly string[];
  readonly doorId: string | null;
  readonly deityId: string | null;
}

interface ChiefPlacement {
  readonly entityId: string;
  readonly homePalaceId: PalaceId;
  readonly palaceId: PalaceId;
}

export interface HourJu {
  readonly chartType: 'hour';
  readonly method: { readonly id: HourMethod; readonly version: string };
  readonly calendar: DayHourPillars & { readonly activeSolarTerm: SolarTerm };
  readonly dun: Dun;
  readonly ju: LuoShuNumber;
  readonly yuan: Yuan;
  readonly juBasis: {
    readonly assignedTerm: SolarTerm;
    readonly upperYuanStartDate: string;
    readonly intercalated: boolean;
  };
}

export interface QiMenChart extends HourJu {
  readonly schemaVersion: 1;
  readonly palaces: Readonly<Record<PalaceId, PalaceAssignment>>;
  readonly xunHead: { readonly pillar: Pillar; readonly hiddenStem: PlateStem };
  readonly chiefStar: ChiefPlacement;
  readonly chiefDoor: ChiefPlacement;
  readonly voidBranches: readonly [EarthlyBranch, EarthlyBranch];
  readonly horseBranch: EarthlyBranch;
}

/** Contract for the future validated chart generator. */
export type GenerateQiMenChart = (input: QiMenInput) => QiMenChart;
