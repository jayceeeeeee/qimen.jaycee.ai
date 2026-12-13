/// <reference types="vite/client" />

import { createClient } from '@supabase/supabase-js';
import type { LayerSelection, LayerSource } from './chart-layers';

export type SavedChart = {
  id: string;
  name: string;
  chart_instant: string;
  time_zone: string;
  layers: LayerSelection;
  layer_sources: LayerSource[] | null;
};

type OwnedTable<Row extends { id: string; name: string }> = {
  Row: Row & { owner_id: string; created_at: string };
  Insert: Omit<Row, 'id'>;
  Update: Pick<Row, 'name'>;
  Relationships: [];
};

type Database = {
  public: {
    Tables: {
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
