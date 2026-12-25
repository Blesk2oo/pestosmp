/** Stops the build with a readable message if the season data has a mistake. */
import type { Season } from './season-types';
import { ingredients } from './ingredients';

export function validateSeasons(seasons: Season[]) {
  const fail = (m: string) => { throw new Error(`Season data: ${m}`); };
  if (!seasons.length) fail('add at least one season.');
  if (seasons.filter((s) => s.current).length !== 1) fail('exactly one season needs current: true.');
  const ids = new Set(['main', 'menu', 'live', 'items', 'events', 'story']);
  const claim = (id: string) => {
    if (!/^[a-z0-9-]+$/.test(id)) fail(`id "${id}" may only use a-z, 0-9 and dashes.`);
    if (ids.has(id)) fail(`id "${id}" is used twice (or is reserved).`);
    ids.add(id);
  };
  for (const s of seasons) {
    claim(s.id);
    for (const item of s.items ?? []) {
      claim(item.id);
      const recipe = item.acquisition?.recipe;
      if (recipe) {
        if (recipe.length !== 3 || recipe.some((row) => row.length !== 3)) fail(`${item.name}: a recipe is 3 rows of 3 slots.`);
        for (const slot of recipe.flat()) if (slot && !ingredients[slot]) fail(`${item.name}: unknown ingredient "${slot}".`);
      }
      if (item.animation === 'crafting' && !recipe) fail(`${item.name}: the crafting animation needs a recipe.`);
      if (item.animation === 'competition' && !item.acquisition) fail(`${item.name}: the competition animation needs acquisition.summary.`);
      if (recipe && !item.acquisition?.summary) fail(`${item.name}: add acquisition.summary.`);
    }
    for (const e of s.events ?? []) {
      claim(e.id);
      if (e.itemId && !s.items?.some((i) => i.id === e.itemId)) fail(`${e.name}: itemId "${e.itemId}" is not an item of ${s.name}.`);
    }
  }
}
