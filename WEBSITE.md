# Pesto SMP website

## Run it
    npm ci
    npm run dev        # local preview while editing
    npm run build      # output in dist/
    npm test           # server status logic
Node version: see "engines" in package.json.

## Fill these in
| What | Where | While empty |
| --- | --- | --- |
| Discord invite | `discordUrl` in `src/config/server.ts` | Buttons lead to the community section, which says "coming soon" |
| Bedrock port | `bedrockPort` in `src/config/server.ts` | Site says "Not published yet". **Bedrock players cannot finish joining without it.** |
| Real rules | `src/data/rules.ts` (set `placeholder: false` per category) | Shown as drafts |

The status section checks `statusAddress` in `src/config/server.ts` through mcstatus.io; visitors are shown `ip`.

## Please confirm on your server
- Heart rules (start 10, max 20, floor 5, craftable) came from README.md.
- Java and Bedrock players share one server (the FAQ says so).
- `/premium` and `/cracked` are usable by normal players (FastLogin allows this by default).
- Whether FastLogin auto-login is enabled for Bedrock/Floodgate. The site makes no promise.
- README.md still says Java Edition only.

## Where things are
| Path | Purpose |
| --- | --- |
| `src/config/server.ts` | IP, version, Bedrock port, Discord link, heart numbers |
| `src/data/` | Seasons, events and items (see SEASONS.md), rules, FAQ, joining steps |
| `src/pages/` | One file per page |
| `src/layouts/Base.astro` | Metadata, social preview tags, fonts |
| `src/components/` | One file per section |
| `src/scripts/site.js` | Copy buttons, menu, tabs, FAQ, scroll behaviour |
| `src/styles/global.css` | Design tokens, layout, scroll animations |
| `src/styles/screens.css` | Illustrated game menus in the tutorial |
| `public/branding/` | Logo (SVG, PNG, light-background version), wordmark, icon |
| `public/favicon.*`, `apple-touch-icon.png`, `icon-*.png` | Browser and phone icons |
| `public/og-image.jpg` | Discord / social preview |
| `public/images/` | Original rendered voxel scenes. They are illustrations, not your world |

Replace the scenes with real screenshots of your server whenever you like: keep the same file names and proportions.
The hero uses three stacked layers (`hero-bg`, `hero-mid`, `hero-fg`); for a single screenshot, save it as
`hero-bg-*` and remove the other two `<img>` tags in `src/components/Hero.astro`.
