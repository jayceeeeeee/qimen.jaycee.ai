import type { CivilTimeInput, DayBoundary, DayHourPillars, EarthlyBranch, HeavenlyStem, Pillar, SolarTerm } from '@jaycee/calendar';
import type { DeityId, DoorId, LuoShuNumber, PalaceId, StarId } from '@jaycee/qimen-data';
import type { defaultHourMethod } from './hour-ju';

export { calculateHourJu, defaultHourMethod } from './hour-ju';
export { calculateEarthPlate } from './earth-plate';
export type { EarthPlate } from './earth-plate';
export { calculateHeavenPlate } from './heaven-plate';
export type { HeavenPlate, HeavenPlacement } from './heaven-plate';
export { calculateDoorPlate } from './door-plate';
export type { DoorPlate } from './door-plate';
export { calculateDeityPlate } from './deity-plate';
export type { DeityPlate } from './deity-plate';
export { calculateRotatingChart } from './rotating-chart';
export type { ChartJu, FourPillars, RotatingChartInput } from './rotating-chart';
export { calculatePeriodLuckPlate } from './period-luck-plate';
export type { PeriodLuckPlate } from './period-luck-plate';
export { branchPalaces, calculateChartMarkers } from './chart-markers';
export type { ChartMarkers } from './chart-markers';
export type ChartType = 'hour' | 'day' | 'month' | 'year';
export type HourMethod = typeof defaultHourMethod | 'chaibu-rotating';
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
  readonly starIds: readonly StarId[];
  readonly doorId: DoorId | null;
  readonly deityId: DeityId | null;
}

interface ChiefPlacement<EntityId extends string> {
  readonly entityId: EntityId;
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
  readonly chiefStar: ChiefPlacement<StarId>;
  readonly chiefDoor: ChiefPlacement<DoorId>;
  readonly voidBranches: readonly [EarthlyBranch, EarthlyBranch];
  readonly horseBranch: EarthlyBranch;
}

/** Contract for the future validated chart generator. */
export type GenerateQiMenChart = (input: QiMenInput) => QiMenChart;
