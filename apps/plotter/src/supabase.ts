/// <reference types="vite/client" />

import { createClient } from '@supabase/supabase-js';
import type { LayerSelection } from './chart-layers';

export type BirthProfile = {
  id: string;
  name: string;
  birth_instant: string;
  time_zone: string;
};

export type SavedChart = {
  id: string;
  name: string;
  chart_instant: string;
  time_zone: string;
  layers: LayerSelection;
  profile_ids: string[];
};

type OwnedTable<Row extends { id: string }> = {
  Row: Row & { owner_id: string; created_at: string };
  Insert: Omit<Row, 'id'>;
  Update: never;
  Relationships: [];
};

type Database = {
  public: {
    Tables: {
      qimen_birth_profiles: OwnedTable<BirthProfile>;
      qimen_saved_charts: OwnedTable<SavedChart>;
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
  };
};

const projectUrl = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = projectUrl && publishableKey
  ? createClient<Database>(projectUrl, publishableKey, { auth: { flowType: 'pkce' } })
  : undefined;
