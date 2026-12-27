# Conventions

How to write code in Brutal Diamond.

## Structure

```
src/primitives/<name>/
  <Name>.svelte           component
  <Name>.stories.ts       stories, title 'Primitives/<Name>' ('Primitives/<Group>/<Name>' in a group)
  tests/<Name>.test.ts    browser tests
  tests/helpers.ts        locators and setup shared by several test files
  tests/harness/<Topic>.test.svelte  components that only tests render
  stories/<Name><Story>.svelte  markup of a story that args alone can't render
  <topic>.ts              logic moved out of the component
  internal/<Part>.svelte  private components, only used by this folder
  index.ts                export { default as Name, type NameProps, ... } from './Name.svelte';
```

- One kebab-case folder per component. Public sub-parts (`CardHeader`) stay in the parent folder;
  related components share a group folder (`typography/`). A ready-made component built from the parts of its group sits at the root of the group folder (`video/Video.svelte`), not in a subfolder of the same name.
- Stories of a group component are titled `Primitives/<Group>/<Name>`, e.g.
  `Primitives/Typography/Link`.
- Export every public type of the component (props, variants) next to it.
- **Imports:** a file in the same folder is imported relatively (`./Button.svelte`); anything outside
  it uses `#lib/`, which maps to `src/` (`#lib/styles/index.css`, `#lib/primitives/button`). A
  component imports its private parts with `./internal/`, and a private part imports the files of its
  parent folder with `#lib/`. No `../` paths. The alias is declared in `package.json` (`imports`,
  which `svelte-package` rewrites to relative paths in `dist`) and in `tsconfig.json` (`paths`, for
  the type checker).
  Stories are the exception: they and their `stories/` files import everything from `src/` with
  `#lib/`, because their imports appear in the examples on the docs pages.
- **File size:** a source file has at most 400 lines (`max-lines`, stories excluded; tests included). Move
  logic into `.ts` modules next to the component, and markup with its styles into private components in
  an `internal/` folder, which is neither exported nor documented (`scripts/public-api.ts` skips it).
  A private part takes its styles with it; a rule that depends on the parent's state uses `:global()`
  on the parent's class, scoped with `:where(.<root>)`, to keep the same specificity.
- **Right to left:** lay out with logical properties and `self-*` position areas, mirror directional
  icons and horizontal arrow keys with `:dir(rtl)`, and isolate numbers and units in `<bdi>`. A shadow offset sideways needs a `-rtl` token with the
  opposite offset.
- **Built-in texts:** English only, and never hardcoded in markup. They go through
  `resolveMessages` and a `messages` prop, never a prop per text. Their types live in
  `src/utils/i18n/messages.svelte.ts`. Don't select elements by a text that can be replaced.
- Re-export each folder from `src/primitives/index.ts`. Export components individually (no barrel
  object) so bundlers can tree-shake.
- **Every public component is listed** in the `docs/components.md` components table (each part of a compound
  component too) and shown in `src/gallery/stories/GalleryAllPrimitives.svelte`. Update both when you add, rename or
  remove a component, and check that no exported component is missing from either.
  Keep the showcases alphabetical by full name, as in the Storybook tree (`Form/Input` sits among the
  `F`s); `npm run lint` fails otherwise.
- **Compound components** (several parts used together, like `Card`) export one namespace object
  from `index.ts`: `export const Card = { Root, Header, ... }`, used as `<Card.Root>` and
  `<Card.Header>`. Part files are named `CardRoot.svelte`, `CardHeader.svelte`; their prop types
  `CardRootProps`, `CardHeaderProps` are exported next to the namespace.

The Markdown files of the repository show in Storybook under `Docs`, one page each in
`.storybook/pages/`. A new file needs its page and an entry in the `pages` of `guide.ts`.

Shared code follows the same `tests/` and `tests/harness/` layout:

```
src/utils/<topic>/   i18n, keyboard, narrow, overlay, scroll; dev.ts and text.ts stay in utils/
src/testing/         helpers for tests
src/testing/story/   helpers for stories
src/tests/           tests of the whole library
```

## Components

| Rule              | Convention                                              |
| ----------------- | ------------------------------------------------------- |
| Variants          | One string union (`'primary' \| 'secondary'`)           |
| Boolean props     | Independent modifiers only (`icon`, `required`)         |
| Native attributes | Extend `HTMLButtonAttributes` and spread `...rest` last |
| Defaults          | Set safe ones explicitly (`type="button"`)              |
| Elements          | Semantic HTML (`button`, `a`, `label`)                  |
| Composition       | Build on existing components (`Dialog`, `Button`)       |

Props live in a `module` script so the type is exported:

```svelte
<script lang="ts" module>
	/** Visual style of a button. */
	export type ButtonVariant = 'primary' | 'secondary';

	type CommonProps = {
		/** Visual style. Defaults to `'primary'`. */
		variant?: ButtonVariant;
	};

	/** Props of `Button`: a `<button>`. */
	export type ButtonProps = CommonProps & HTMLButtonAttributes;
</script>

<script lang="ts">
	let { variant = 'primary', class: className, children, ...rest }: ButtonProps = $props();
</script>

<button class={['btn', variant, className]} {...rest}>{@render children?.()}</button>
```

## Styles

Wrap everything in the component layer, and only use tokens:

```svelte
<style>
	@layer bd.components {
		.btn {
			padding: var(--padding-action);
			border: var(--border-thin);
			box-shadow: var(--shadow-flat);
		}
		.btn:not(:disabled)[aria-pressed='true'] {
			box-shadow: var(--shadow-pressed);
		}
	}
</style>
```

- **Layer:** `@layer bd.components` lets consumers override with plain CSS, without `!important`.
- **Tokens:** no literal colour, spacing, border, shadow, font or duration. Stylelint
  (`npm run lint`) rejects hex, `rgb()` and named colours, `px` and `rem` lengths, literal durations,
  `!important` and physical properties (`margin-left`, `right`, `text-align: left`); use logical ones
  (`margin-inline-start`, `inset-inline`). When one is unavoidable, add a narrow
  `/* stylelint-disable-next-line <rule> -- <why> */` above it, with a short reason. Layout values
  (`width: 100%`, `aspect-ratio`, `z-index`) can stay literal.
  Families: `--bg-*`, `--color-*`, `--gap-*`, `--padding-*`, `--border-*`, `--radius`, `--shadow-*`, `--font-*`.
- **Token names:** a token shared by several components puts the property first (`--gap-md`,
  `--shadow-flat`); a token of one component puts the component first (`--card-footer-gap`,
  `--table-bg`). End a colour token with `-bg` (background), `-fg` (text and icons) or `-color` (any
  other colour: line, outline, chevron), and a composite one with `-border` or `-shadow`. A variable
  a component sets for its own use, not for consumers, starts with `--bd-` (`--bd-ratio`).
- **Where they live:** layout, derived tokens (shadows, composite borders) and the default value of
  every component token in `src/styles/tokens.css`; per-theme primitives in
  `src/styles/theming/themes/<name>/`; neutrals per colour mode in `src/styles/theming/modes/`.
- **Theme folders:** `themes/<name>/index.css` is the entry. It holds the theme's root tokens and
  imports its other files, such as `components.css` for tokens scoped to one component.
- **Order in `tokens.css`:** tokens are grouped by family, one group per blank line, with no comments.
  The `:root` block holds the scales (widths, spacing, motion, type) that themes don't override.
  The `:where(:root, [data-theme], [data-mode])` block holds the defaults that themes and modes
  override: shared families first (borders, colours, shadows, outlines, gaps, paddings, margins,
  fonts), then component tokens in alphabetical order. Add a token to its family's group, or start a
  new group in its place, and keep each component's tokens together.
- **Density:** every component handles `data-density="compact"`, so check it for each new component,
  part or spacing token. Take paddings and gaps from the `--gap-*` and `--padding-*` families, or
  from a component token with its compact value in `density.css` (and in a theme's own
  `density.css` when the theme overrides it); a literal `--space-*` never gets tighter. A token set
  in a `density.css` is declared, in `tokens.css` and in every theme, in the rule that also matches
  a `comfortable` element inside a compact one. Keep touch targets at least 24px, and cover the
  component in `src/styles/theming/density.test.ts`.
- **Theme files:** a theme starts from the primitives (accent palette, `--shadow-offset`, font
  weights, tracking) and the shadows and composite borders derived from them. It may override any
  token when its design calls for it (`--shadow-pressed`, `--border-outline-style`, a component token).
- **Theme differences:** add a component token (`--button-filled-shadow`) with its default in
  `tokens.css` (or a `var()` fallback in the component) and override it per theme. Components stay
  theme-agnostic.
- **States:** select on ARIA (`[aria-pressed='true']`, `[aria-current='page']`) and guard
  interactions against every way the element can be disabled (`:disabled` for native controls,
  `[aria-disabled='true']` for the others).
- **Text on coloured fills:** `--color-on-accent`.

## Accessibility

- Form components take `label` and `required` and wire the label to the control. `label` is always optional: without it, the consumer names the control, for example with `aria-label`. To add a description or an error, wrap a control without its own `label` in `Field`.
- Expose state through ARIA attributes, not only classes.
- The Storybook a11y addon must stay clean; fix violations instead of disabling rules.

## Tests & stories

|         | Tests (`*.test.ts`)                      | Stories (`*.stories.ts`)                        |
| ------- | ---------------------------------------- | ----------------------------------------------- |
| Tooling | `vitest-browser-svelte`, real Chromium   | `preview.meta` + `meta.story`                   |
| Query   | `page.getByRole(role, { name })`         | `within(canvasElement).getByRole(...)`          |
| Cover   | default, each variant/prop, events, ARIA | one story per property, `argTypes` for controls |
| Extra   | assert behaviour, not markup             | `.test()` for interactions, never `play`        |

The first story is `Showcase`, an advanced example, and the second is `Usage`,
the simplest use case; the docs page shows their controls under `Usage`. After them, one story per
property shows all its values together (`Variants`, `Sizes`, `States`, `Placements`), not one story
per value. `Showcase` is a realistic screen that makes people want to use the component, not a list
of its variants.

The meta of a component with other public parts lists them in `subcomponents`, keyed by the name a
consumer writes (`'Card.Media'`), so that the docs page shows a props tab for each. Give a native
attribute that shows up in a table a `description` in `argTypes`.

Every interaction of a story can be replayed without reloading the page: what deletes, dismisses,
disables or uses up something comes with a way back, such as an undo, a restore or a toggle.

A story never works around a component or theme bug: write it as a consumer would, and fix the bug
where it is.

A story with a `.test()` shows as a folder in the sidebar, so `Showcase` and the gallery have none:
their test goes on a copy tagged `['!dev', '!autodocs']`, such as `ShowcaseTest`.

Stories are centred, the default layout: give a demo that needs room a width and `max-width: 100%`.
Only whole pages, such as the layout components and the gallery, use `layout: 'fullscreen'`.

Every story renders and is checked for accessibility in each theme and mode. Its `.test()` runs only
on `base-light`, while a `play` function would run in all eight.

A story that needs its own markup puts it in `stories/<Name><Story>.svelte` and spreads
`demo(Component, source)` from `#lib/testing/story/demo` before its `args`, with the source imported with
`?raw` so that the docs page shows it.

The `<script>` of a `stories/` file is read on the docs page, so keep it tidy:

- **Imports** in three groups separated by a blank line: the component of the story and its parts,
  then the rest of `#lib/`, then packages (`svelte`, icons). Import a module once
  (`import { H3, P }`).
- **Declarations:** no blank line between consecutive one-line declarations of the same kind (`let`,
  `const`, `type`). Separate different kinds, `$props()`, multi-line declarations and functions.

```ts
import Button from '#lib/primitives/button/Button.svelte';

import { Card } from '#lib/primitives/card';
import { H3, P } from '#lib/primitives/typography';

import StarIcon from 'phosphor-svelte/lib/StarIcon';

let name = $state('');
let email = $state('');

const isValid = $derived(email.includes('@'));
```

Component tests run on the default styles and name no theme. A test that needs a theme, or runs in
every theme, goes in `src/styles/theming/` and imports `#lib/testing/themes`, which loads every theme
folder:

- `components/`: invariants of every theme. Check what the theme renders, never its name.
- `traits/`: behaviour only some themes have. `traitTests` detects the trait from tokens, skips the
  themes without it and fails when none has it.

Tests of theming itself (loading, overriding) stay at the root of `theming/` and may name a theme. To
lower the contrast floors for a theme that draws faint lines on purpose, set `faintLines` on its
`ThemeDefinition` in `registry.ts`; never branch on its name.

Use `getByText` only for an element with no ARIA role (`Label`, `Caption`), and `getByTestId` for decorations hidden from assistive technology.

## Comments & JSDoc

- **Exports:** every exported type, prop and function gets a one-sentence `/** */`, capitalised,
  ending with a period. State the default (`Defaults to 'primary'.`) and when a prop is
  conditional (`Only used with href.`).
- **Describe the consumer's view**, not the implementation.
- **Public helpers** (`setTheme`, `getTheme`) also use `@param` and note side effects (async,
  writes `data-theme` on `<html>`). Leave the types out of `@param` and `@returns`; TypeScript
  already states them.
- **Inherited props:** when a props type gets props from another type (`MenuItemProps`, a private
  `CommonProps`), its JSDoc names the notable ones, `disabled` first, for example "Takes the props
  of `Menu.Item` (`disabled`, `shortcut`). If a part has no such prop, say where it lives: "`Menu.Sub`
  has no `disabled`, set it on its `Menu.SubTrigger`."
- **Allowed comments:** JSDoc, lint/check suppressions and TypeScript directives only. No inline `//` or `/* */`
  comments in any language.
- **Examples:** the main props type of each component has an `@example` with a complete, copyable
  ` ```svelte ` block: the `<script lang="ts">` importing from `'brutal-diamond'`, then the markup.
  Write the closing tag as `<\/script>`, or the Svelte parser ends the module script there.
  `npm run check` compiles every example, and `npm run build` publishes them in `dist/llms-full.txt`.
- **Lint suppressions** stay narrow and close right after the line they cover.
  The exception is `svelte/no-navigation-without-resolve`: components render a consumer-supplied
  `href`, so the library cannot resolve it through a router. The rule is turned off for
  `src/primitives` in `eslint.config.ts`, not with an inline comment.

```ts
/** Renders an `<a>` pointing to this URL instead of a `<button>`. */
href?: string;
/** Browsing context of the link. Only used with `href`. */
target?: HTMLAnchorAttributes['target'];
```

## Functions

Write functions to be read top to bottom, not decoded.

- **One job:** a function does one thing; split it when its name needs "and" or it passes about 25
  lines.
- **Phases:** separate guards, computation and side effects with a blank line.
- **Guards first:** return early on invalid or trivial input instead of nesting the main path.
- **Named steps:** give each intermediate result a `const` that says what it is, rather than chaining
  or nesting expressions into one statement.
- **Conditions:** name a compound condition (`const isOutside = ...`); no nested ternaries, use
  `if` or a lookup object.
- **One statement per line:** no comma tricks or long `&&` / `?.` chains doing work for effect.
- **Signatures:** annotate the return type of exported functions; keep parameters to three or fewer,
  past that take an options object.
- **Pure first:** extract logic that needs no DOM or state into a plain function in a `.ts` file so
  it can be tested alone.

```ts
/**
 * Tells whether a click landed on the backdrop, outside the dialog box.
 *
 * @param event - Click event received by the `<dialog>` element.
 */
function isBackdropClick(event: MouseEvent): boolean {
	const dialog = event.currentTarget as HTMLDialogElement;
	if (event.target !== dialog) return false;

	const rect = dialog.getBoundingClientRect();
	const isInsideHorizontally = event.clientX >= rect.left && event.clientX <= rect.right;
	const isInsideVertically = event.clientY >= rect.top && event.clientY <= rect.bottom;

	return !(isInsideHorizontally && isInsideVertically);
}
```

## Naming

| What                | Style            | Example                  |
| ------------------- | ---------------- | ------------------------ |
| Component / file    | `PascalCase`     | `CardHeader.svelte`      |
| Folder, plain `.ts` | `kebab-case`     | `control-height.test.ts` |
| CSS class           | short, lowercase | `btn`, `primary`         |
| Token               | `--family-name`  | `--shadow-flat`          |
| Component token     | `--component-…`  | `--card-footer-gap`      |

Formatting is Prettier's job (tabs, single quotes, 100 cols).
