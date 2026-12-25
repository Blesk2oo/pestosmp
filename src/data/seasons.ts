// Edit seasons here (guide: SEASONS.md). Textures go in public/items/, pictures in public/images/.
import type { Season } from './season-types';
import { validateSeasons } from './validate';
export type * from './season-types';

export const seasons: Season[] = [{
  id: 'season-1', number: 1, name: 'Season 1', current: true, status: 'live', art: '/images/world-1600.webp',
  description: 'A fresh chapter of Pesto SMP, with new goals and its own special items to chase.',
  items: [{
    id: 'golden-carrot', name: 'Infinite Golden Carrot', image: '/items/golden_carrot.png', effects: ['glint'], theme: 'gold',
    description: 'An enchanted golden carrot you can eat again and again. Endless food, so there is nothing else to carry.',
    attributes: ['Can be eaten infinitely', 'Unlimited food'], event: 'Invitation competition',
    acquisition: { kind: 'competition', summary: 'The player who invites the most players to Pesto SMP wins the Infinite Golden Carrot.' },
  }, {
    id: 'flame-sword', name: 'Flame Sword', image: '/items/flame_sword.png', frames: 4, effects: ['fire', 'fireball'], theme: 'fire',
    description: 'A fire-themed sword. Right-click to launch a fireball, then wait out its cooldown.',
    attributes: ['7.5 attack damage', 'Fire Aspect III', 'Right-click: fireball (has a cooldown)'], event: 'Crafted',
    acquisition: {
      kind: 'crafting', summary: 'Craft it in a 3×3 crafting grid.',
      recipe: [
        ['gold_ingot', 'dragon_egg',    'gold_ingot'],
        ['gold_ingot', 'diamond_sword', 'gold_ingot'],
        ['gold_ingot', 'fire_charge',   'gold_ingot'],
      ],
    },
  }],
  events: [{
    id: 'end-opening', name: 'The End Opening', category: 'Server milestone', status: 'upcoming', presentation: 'portal',
    summary: 'The day the End opens on Pesto SMP. A milestone for the whole server.',
    date: '[EVENT DATE]', time: '[EVENT TIME]',
    cover: { src: '/images/end/cover-1600.webp', small: '/images/end/cover-800.webp', alt: 'Illustration of the End: obsidian pillars around a portal on a floating island' },
    layers: [
      { src: '/images/end/sky-1600.webp', small: '/images/end/sky-960.webp' },
      { src: '/images/end/far-1600.webp', small: '/images/end/far-960.webp' },
      { src: '/images/end/island-1600.webp', small: '/images/end/island-960.webp' },
    ],
  }, {
    id: 'invitation-competition', name: 'Invitation Competition', category: 'Competition', status: 'upcoming', itemId: 'golden-carrot',
    summary: 'Bring players to Pesto SMP. Whoever invites the most wins the Infinite Golden Carrot.',
    date: '[EVENT DATE]', time: '[EVENT TIME]',
    cover: { src: '/images/camp-1600.webp', small: '/images/camp-800.webp', alt: 'Illustration: two players meeting at a campfire' },
    participation: 'Invite players to Pesto SMP. The player who invites the most wins.',
    rewards: ['Infinite Golden Carrot'],
  }],
}];

validateSeasons(seasons);

export const currentSeason = seasons.find((s) => s.current) ?? seasons[0];
export const otherSeasons = seasons.filter((s) => s !== currentSeason).sort((a, b) => b.number - a.number);
export const seasonPath = (s: Season) => (s === currentSeason ? '/seasons' : `/seasons/${s.id}`);
export const statusLabel: Record<string, string> = { upcoming: 'Upcoming', live: 'Now playing', completed: 'Completed' };
