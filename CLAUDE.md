# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The website for RAW (raw.london): a Nuxt 4 app with all content from Storyblok, deployed to Netlify as a fully prerendered static site. `README.md` has the full setup, environment variable and script reference.

## Commands

```bash
npm run dev                  # Dev server on :3000
npm run dev:ssl              # HTTPS proxy :3010 → :3000, needed by the Storyblok Visual Editor
npm run lint                 # vp check: Oxlint + Oxfmt + type-aware checks (lint:fix to auto-fix)
npx vp check <path>          # Same checks on specific files
npm run typecheck            # nuxt typecheck, includes Vue templates
npm run build                # Production build; prerenders every route, so it needs Storyblok access

npm run sb:schema-validate   # Check the local Storyblok schema
npm run sb:schema-diff       # Dry run of a schema push
```

There is no test suite. Verify changes with `lint`, `typecheck` and the running site.

`sb:schema-push`, `sb:schema-rollback`, `sb:migrations-run` and `sb:migrations-rollback` change the live Storyblok space. Always run the diff or dry-run first (`sb:schema-diff`, `sb:migrations-dry`).

## Architecture

### Content rendering

Every URL goes through `app/pages/[...slug].vue`: `useStory` fetches the story for the path, the story's content type selects a `Template*` component (page, post, event, project), and the template maps each entry in `story.content.blocks` to a `Block*` component through an explicit `v-if`/`v-else-if` chain. There is no dynamic component resolution, so a block without a branch in a template silently renders nothing. The global `settings` story (navigation, footer, statement) is fetched separately in `app/app.vue`.

The page, event and project templates wrap each block in `UiTheme` and use `blockHelpers` (`app/utils/storyblok.ts`) to control vertical spacing. Adjacent blocks with the same theme collapse their padding, and full-width media blocks have none. A block with unusual spacing may need changes to the scoped CSS in each template that renders it.

### Schema as code

`.storyblok/schema/` is the source of truth for both the CMS and the TypeScript types. Types are inferred, so there is no generation step. Import them from `#storyblok-schema`: `Block<'block_hero'>` for block props, `StoryOf<'page'>` for stories, `Relation<'project'>` for reference fields (which stay a UUID string if unresolved, so narrow before use).

To add a block:

1. Define it in `.storyblok/schema/blocks/` and register it in `schema.ts`.
2. Create the component in `app/components/block/`, with `v-editable="block"` on the root element.
3. Add a branch to every template that can contain it.
4. If it references other stories, add `<block_name>.<field>` to `relations` in `app/pages/[...slug].vue`.
5. Validate and diff the schema. It must be pushed before editors can use the block.

### Storyblok client

`app/plugins/storyblok.ts` creates one shared client for the whole process, and the `@storyblok/nuxt` module's own client is disabled. This is deliberate: a client per rendered page exceeds Storyblok's rate limit (429) during a full prerender. Use `useStoryblokClient()` in components.

In server or build code that lists many stories or links, wrap the iteration in `collectStoryblokItems` (`server/utils/storyblokWalk.ts`), which restarts if content is published part-way through.

### Prerendering

- `routeRules` prerenders `/**` by crawling from `/`. The `prerender:routes` hook in `nuxt.config.ts` adds all published posts, because some aren't linked anywhere. Any other unlinked page won't be generated.
- URLs with query strings are not prerendered, so query-driven UI such as category filters has to work on the client.
- Published content only goes live after a rebuild.
- `IS_SPA=true` turns off SSR and prerendering, which hides SSR and hydration errors.
- `NUXT_STORYBLOK_VERSION` fetches drafts unless it is exactly `published`.

### Server

`server/api/` holds the GoHighLevel form endpoints, the oEmbed lookup, the Mux asset list used by the Storyblok field plugin, and sitemap sources. `server/middleware/junk.ts` returns 404 for bot probes and any path with an extension outside its allowlist, so a new server-rendered file type must be added there.

### Client state

`app/stores/app.ts` persists only cookie consent and video data capture, in cookies. Google Analytics is in manual mode and starts only after consent, from `app/app.vue`.

## Conventions

- Import with `@/` (app) or `@@/` (root); `~/` is a lint error. Components, composables and utils are auto-imported, with components named by folder (`ui/Button.vue` → `<UiButton>`).
- Tailwind v4 is configured in `app/assets/css/app.css`, which resets the default colors, breakpoints, fonts and text sizes. Only the project's tokens exist, and `md` is 800px.
- When adding a text size or color token, also add it to `app/utils/twMerge.ts`, or class merging will treat it incorrectly. Breakpoints are duplicated in `image.screens` in `nuxt.config.ts`.
- Scoped styles that use Tailwind features need `@reference "@/assets/css/app.css";`.
- `.storyblok/` is excluded from linting and formatting, and uses semicolons unlike the rest of the code.
- Commits follow Conventional Commits with a lowercase, imperative subject and no trailing period, enforced by a `commit-msg` hook.
- `develop` is the working branch: branch features from it. `main` is production, released by a pull request from `develop`.
