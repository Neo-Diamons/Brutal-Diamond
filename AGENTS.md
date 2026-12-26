# AGENTS.md

Brutal Diamond (`brutal-diamond`): a Svelte 5 component library with a neo-brutalist look, themed
through CSS custom properties. Published from `dist/`, documented in Storybook.

## Read first

- [docs/conventions.md](docs/conventions.md): structure, component props, styles, accessibility, tests,
  JSDoc and naming. Follow it for every change.
- [README.md](README.md): install and index of the [docs/](docs) for consumers.

## Commands

Requires Node 26 and npm 11.16 or later.

```sh
npm run storybook                       # component explorer on http://localhost:6006
npm test                                # vitest, browser tests via Playwright (real Chromium), full suite
npx vitest --run src/primitives/<name>  # only the tests of one folder or file
npm run check                           # svelte-check + compile every JSDoc @example
npm run lint                            # prettier --check + eslint + stylelint
npm run format                          # prettier --write
npm run build                           # svelte-package, dist/llms-full.txt, publint
```

Before finishing a change, run `npm run format`, `npm run lint` and `npm run check`, then only the
tests of what you touched (`npx vitest --run src/primitives/card`). The full suite is slow: leave it
to CI.

## Layout

- `src/primitives/<name>/`: one folder per component with `<Name>.svelte`, `<Name>.stories.ts`,
  `tests/<Name>.test.ts` and `index.ts`. Each folder is re-exported from `src/primitives/index.ts`.
  Private components go in its `internal/` folder, the components that render stories in `stories/`, tests in `tests/` and their harness
  components in `tests/harness/`. Source files have at most 400 lines.
- `src/styles/tokens.css`: layout, derived tokens and default component tokens, grouped by family
  (see [docs/conventions.md](docs/conventions.md)).
- `src/styles/theming/themes/` and `src/styles/theming/modes/`: per-theme primitives and per-mode
  neutrals.
- `scripts/`: build helpers (`generate-llms.ts`, `check-examples.ts`).
- `dist/`, `coverage/`, `storybook-static/`: generated, never edit.

## Rules that are easy to miss

- Styles go inside `@layer bd.components` and use tokens only; no literal colour, spacing, border,
  shadow, font or duration.
- Import siblings in the same folder and private parts (`./internal/`) with `./`, everything else with
  `#lib/` (maps to `src/`); no `../`. Stories and their `stories/` files import everything from `src/`
  with `#lib/`, so that the examples on the docs pages show real paths.
- Components stay theme-agnostic. Theme differences are component tokens overridden per theme.
- Every component handles compact density: see **Density** in
  [docs/conventions.md](docs/conventions.md).
- Only JSDoc, lint suppressions and TypeScript directives are allowed as comments. Every exported
  type and prop gets a one-sentence JSDoc, and each component's main props type has a complete
  `@example` (write `<\/script>` inside it).
- Select states on ARIA attributes, and guard interactions against every way an element can be
  disabled.
- Keep the Storybook a11y addon clean; fix violations rather than disabling rules.
- Keep the showcases of `src/gallery/stories/GalleryAllPrimitives.svelte` alphabetical by full name, as in the Storybook tree
  (`Form/Input` sits among the `F`s); the `local/gallery-sorted` lint rule enforces it.
- Tests use `page.getByRole`, assert behaviour rather than markup, and run in real Chromium.

## Commits and releases

Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`). Releases are automated by
release-please; don't edit `CHANGELOG.md`, `.release-please-manifest.json` or the version in
`package.json` by hand.

A breaking change (a removed or renamed export, prop or CSS token, or a changed default) is marked
with `!` after the type (`feat(card)!:`) and a `BREAKING CHANGE:` footer saying what to change. Add
it to the matching release in [docs/upgrading.md](docs/upgrading.md) in the same change. Pre-1.0,
breaking changes ship in a minor release.
