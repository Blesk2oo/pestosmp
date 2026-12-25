import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://pestosmp.qd.je',
  // Old bookmarks to the former Special Items page land on the item list.
  redirects: { '/special-items': '/seasons#items' },
});