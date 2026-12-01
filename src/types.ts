export const THEMES = ['neon', 'light', 'team'] as const;
export const LAYOUTS = ['landscape', 'portrait'] as const;
export const PRESETS = ['nfl', 'nba', 'mlb', 'custom'] as const;

export type Theme = (typeof THEMES)[number];
export type Layout = (typeof LAYOUTS)[number];
export type Preset = (typeof PRESETS)[number];

export type Spot = {
  id: string;
  name: string;
  short?: string;
  color?: string;
  art?: string;
};

export type Board = {
  id: string;
  title: string;
  theme: Theme;
  layout: Layout;
  preset: Preset;
  spots: Spot[];
};

export type BoardIssue = {
  file: string;
  errors: string[];
};
