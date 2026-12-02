export const LAYOUTS = ['landscape', 'portrait'] as const;
export const PRESETS = ['nfl', 'nba', 'mlb', 'custom'] as const;

export type Layout = (typeof LAYOUTS)[number];
export type Preset = (typeof PRESETS)[number];

export type Spot = {
  id: string;
  name: string;
  short?: string;
  art?: string;
};

export type Board = {
  id: string;
  title: string;
  layout: Layout;
  preset: Preset;
  spots: Spot[];
};

export type BoardIssue = {
  file: string;
  errors: string[];
};
