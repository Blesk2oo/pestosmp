# Seasons, events and special items

All content is in `src/data/seasons.ts`. The scroll story, the quick lists, the home page
showcase and the season pages are generated from it. Run `npm run build` after editing;
a mistake (duplicate id, unknown ingredient, bad recipe) stops the build with a message.

## Fill in a date
Replace `'[EVENT DATE]'` / `'[EVENT TIME]'` with your text. Set `status` to `'upcoming'`,
`'live'` or `'completed'`. Delete any line you do not want shown.

## Add a new season
1. Add an object to the `seasons` array. Only `id`, `number` and `name` are required.
2. Move `current: true` to it and set the old season's `status: 'completed'`.
3. The new season is shown at `/seasons`; the old one moves to `/seasons/season-1`
   and a season switcher appears by itself.

    { id: 'season-2', number: 2, name: 'Season 2', current: true, status: 'upcoming',
      description: '…', art: '/images/your-picture.webp',
      items: [], events: [] },

The home page shows the current season and its items.

## Add an item (inside `items`)
    { id: 'my-item', name: 'My Item', image: '/items/my_item.png', theme: 'end',
      description: '…', attributes: ['…'],
      acquisition: { kind: 'other', summary: 'How to get it.' } },

The scene is chosen automatically:

| You give | Scene |
| --- | --- |
| `acquisition.recipe` (3 rows of 3) | crafting grid, then the finished item |
| `acquisition.kind: 'competition'` | invitation competition (its wording is about invites) |
| anything else | generic reveal |

For a different kind of competition use `animation: 'reveal'`, or add a new component in
`src/components/season/` and list it in `ItemScene.astro`.

Textures are square pixel PNGs in `public/items/`. For an animated one, stack the frames
vertically and set `frames`. `effects`: `'glint'`, `'fire'`, `'fireball'`.
`theme`: `'gold'`, `'fire'`, `'end'` (default red).

New recipe ingredients: add the PNG and one line to `src/data/ingredients.ts`.

## Add an event (inside `events`)
    { id: 'my-event', name: 'My Event', summary: '…', category: 'PvP', status: 'upcoming',
      date: '[EVENT DATE]', time: '[EVENT TIME]',
      cover: { src: '/images/my-cover.webp', alt: 'What it shows' },
      gallery: [{ src: '/images/one.webp', alt: '…', caption: '…' }],
      participation: '…', rewards: ['…'], notes: '…', itemId: 'my-item' },

Without a `cover` the event is shown as text only. `presentation: 'portal'` with a `cover`
(or parallax `layers`) gives the large opening animation.

## Server status
The checked address is `statusAddress` in `src/config/server.ts`. The address visitors see is `ip`.
