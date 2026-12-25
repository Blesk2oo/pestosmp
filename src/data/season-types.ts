/** Shapes used by the season pages. Only `id`, `name` and `number` are required for a season. */
export type Status = 'upcoming' | 'live' | 'completed';

export interface Picture { src: string; alt: string; small?: string; caption?: string }

export interface Item {
  id: string;                         // unique within the whole site; used for #links
  name: string;
  description?: string;
  image?: string;                     // square pixel texture in public/items/
  frames?: number;                    // frames in a vertical animation strip
  effects?: ('glint' | 'fire' | 'fireball')[];
  theme?: 'gold' | 'fire' | 'end';    // colour of the showcase (default: red)
  attributes?: string[];
  event?: string;                     // short label, e.g. "Invitation competition"
  acquisition?: {
    kind: 'competition' | 'crafting' | 'other';
    summary: string;                  // one sentence: how to get it
    /** 3 rows of 3 ingredient ids from ingredients.ts, or null for an empty slot. */
    recipe?: (string | null)[][];
  };
  /** Which scroll scene to use. Left out, it is chosen from `acquisition`. */
  animation?: 'crafting' | 'competition' | 'reveal';
}

export interface SeasonEvent {
  id: string;                         // unique within the whole site
  name: string;
  summary: string;
  category?: string;
  status?: Status;
  date?: string;                      // free text, e.g. '14 March 2027' or '[EVENT DATE]'
  time?: string;
  cover?: Picture;
  gallery?: Picture[];
  participation?: string;
  rewards?: string[];
  notes?: string;
  itemId?: string;                    // a special item this event is about
  presentation?: 'portal' | 'feature';
  /** Parallax layers for the portal presentation, back to front. */
  layers?: { src: string; small?: string }[];
}

export interface Season {
  id: string;                         // e.g. 'season-2'; becomes /seasons/season-2
  number: number;
  name: string;
  description?: string;
  art?: string;                       // wide cover image
  current?: boolean;                  // exactly one season
  status?: Status;
  start?: string;
  end?: string;
  items?: Item[];
  events?: SeasonEvent[];
}
