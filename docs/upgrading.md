# Upgrading

Brutal Diamond follows [semantic versioning](https://semver.org), and is below 1.0. While the major
version is 0, a **minor** release (`0.3` to `0.4`) can contain breaking changes, and a **patch**
release (`0.4.0` to `0.4.1`) never does. Pin the minor version (`~0.4.0`) if you want to choose when
to take them.

## Reading the changelog

[CHANGELOG.md](../CHANGELOG.md) is generated from the commit messages at each release, and lists
the changes by type:

- **⚠ BREAKING CHANGES** comes first when a release has any. Read it before upgrading.
- **Features** and **Bug Fixes** follow, each linked to its commit.

A breaking commit is marked with `!` (`feat!:`), and its description says what to change.

## Breaking changes by release

### 0.7.0

- **Theme and mode CSS:** `setTheme`, `setMode` and `followSystemMode` no longer load it, so that
  apps don't ship themes they never use. Import what your app can show, such as
  `brutal-diamond/themes/modern.css` and `brutal-diamond/modes/dark.css` (or
  `brutal-diamond/themes/builtin.css` for all of them). To keep loading a theme on demand, see
  [Load a theme on demand](theming.md#load-a-theme-on-demand).
- **Following the system mode:** `setMode` now stops an active `followSystemMode`, so the mode you
  set stays when the operating system changes. Call `followSystemMode` or `setMode('system')` to
  follow it again.
- **Font:** `brutal-diamond/font` is gone, and `@fontsource-variable/karla` is no longer a peer
  dependency. Install it and `import '@fontsource-variable/karla'` instead.
- **Select check mark:** the mark is now drawn with a mask. `--select-item-check` only turns it on
  (`''`); if you set it to another character, set the shape with `--select-item-check-mask` instead.
- **Select and combobox items:** the content of an item is now
  wrapped in one element, and unselected items keep room for the check mark. Update CSS that targets
  direct children of an item.
- **Icon buttons:** `<Button icon>` is now as tall as a text button of the same `size`, instead of
  one size for all. It no longer reads `--padding-icon`, and the modern theme no longer sets
  `--button-square-size`. Set `--button-square-size` to choose the side yourself.

### 0.6.0

- **Built-in texts:** the props that each replaced one built-in text are gone. Pass the text in
  `messages`, or replace it across the app with `setMessages`.

| Component          | Before             | After                                     |
| ------------------ | ------------------ | ----------------------------------------- |
| `Spinner`          | `label="…"`        | `messages={{ label: '…' }}`               |
| `Toaster`          | `label="…"`        | `messages={{ label: '…' }}`               |
| `Toast`            | `dismissLabel="…"` | `messages={{ dismiss: '…' }}`             |
| `Sidebar.Toggle`   | `label="…"`        | `messages={{ label: '…' }}`               |
| `Combobox.Content` | `emptyMessage="…"` | `messages={{ empty: '…' }}`               |
| `Confirmation`     | `triggerLabel="…"` | `messages={{ trigger: '…' }}`             |
| `Confirmation`     | `title="…"`        | `messages={{ title: (itemName) => '…' }}` |
| `Confirmation`     | `description="…"`  | `messages={{ description: '…' }}`         |
| `Confirmation`     | `confirmLabel="…"` | `messages={{ confirm: '…' }}`             |
| `Confirmation`     | `cancelLabel="…"`  | `messages={{ cancel: '…' }}`              |

- **Svelte:** the minimum version is now `5.56` (was `5.29`), for the declaration tags the
  components use. Update `svelte` in your project.

- **Rail:** a `Rail.Item` with a `value` now reports the section on display with
  `aria-pressed="true"` (and `aria-controls` pointing at the sidebar) instead of
  `aria-current="true"`, and no item is pressed while the sidebar is closed. A `Rail.Item` with an
  `href` keeps `aria-current="page"`. Update any selector or test that looked for
  `aria-current="true"` on a rail button.
  Clicking a `Rail.Item` with a `value` and no `href` now also opens a closed sidebar on that
  section, and closes the sidebar when that section is already on display.
  A `Rail.Item` with both `href` and `value` is a link that also selects the section without opening
  or closing the sidebar; it is only
  marked `aria-current="page"` through `active`, no longer through its section, and reports the
  section with `aria-expanded`.

- **Shell:** below `--layout-breakpoint` (`40rem` by default; set it on the shell or an ancestor to
  move it), `Sidebar.Root` floats over the main content, next to the rail, instead of sitting beside
  it, and a scrim closes it when clicked. To keep the sidebar beside the content, make the shell
  wider than the breakpoint. Override the scrim with `--layout-scrim-bg`. While it floats, the main
  content is inert, focus moves into the sidebar when it opens, and Escape closes it and gives the
  focus back. The breakpoint applies once the page is interactive, so a shell rendered on the server
  starts wide unless you pass `narrow`; with `open={false}` its sidebar is not open meanwhile.
  `Sidebar.Root` without an `open` now follows the new `open` of `Shell.Root`; set it there
  (`<Shell.Root open={false}>`) to render a closed sidebar right on the server, since the rail
  renders before the sidebar.
  With a `Navbar.Root` in the shell, the sidebar opens below the breakpoint in a full-height `Sheet`
  above the navbar instead of floating. The sheet handles its own focus and Escape, and the sidebar
  keeps its state, such as typed text and folded groups, when the shell crosses the breakpoint. The
  sidebar closes when the shell narrows into a sheet, so it never covers the page on load, and
  comes back open when the shell widens again unless you opened or closed it yourself meanwhile.
  Without JavaScript, an open sidebar of a shell with a `Navbar.Root` that you pass `narrow`
  follows the main content instead of floating.

- **Button:** a `Button` is now sized by its content and no longer carries a `margin-bottom`. It used to
  fill the width of its container (`width: 100%`) and reserve `--margin-button` below it. To keep the
  old layout, set `width: 100%` and `margin-bottom: var(--margin-button)` on it, for example
  `<Button class="wide">` with a rule of your own. `Card.Footer` and `Pagination` size their buttons
  themselves and are unchanged.

- **Select, Combobox and Menu.RadioGroup:** `Select.Root`, `Combobox.Root` and `Menu.RadioGroup`
  are generic over their value (`Value extends string`), so `bind:value` accepts a union such as
  `'list' | 'grid'` and `onchange` receives it, without a cast. Remove the casts you added; a
  `$state('')` typed as `string` keeps working.

- **Card and typography:** `Card.Root`, `H1`, `H2`, `H3` and `P` no longer carry an outer
  `margin-bottom`, so they can be placed by the layout around them. The tokens `--card-margin`,
  `--margin-text-sm`, `--margin-text-md` and `--margin-text-lg` are removed. To keep the old spacing,
  space the siblings with `gap` on their container, or add a `margin-bottom` of your own to them.

- **Card, Tabs and Table:** they now adapt to their own width, not the viewport. Below
  `--card-breakpoint` (`40rem`), `--tabs-breakpoint` or `--table-breakpoint` (`30rem` each), a
  horizontal `Card.Root` stacks its media above the other parts, vertical `Tabs` put the list above
  the panels, and `Table.Root` uses the new `--table-cell-padding-compact` instead of
  `--table-cell-padding`. The breakpoint applies once the page is interactive, so a server-rendered
  component starts wide unless you pass `narrow`. Set a breakpoint to `0px` to keep the old layout at
  every width. Each of them, and `Shell.Root`, also gives `narrow` to its `children` snippet and
  accepts `bind:narrow`.

- **Sidebar:** a `Sidebar.Root` rendered inside another `Sidebar.Root` now throws instead of
  silently replacing the outer sidebar's registration and sharing its open state. To nest a second
  navigation, wrap the inner `Sidebar.Root` in its own `Shell.Root`.

### 0.5.0

- **Card and Confirmation:** the `split` prop of `Card.Footer` and `Confirmation` is renamed
  `flush`. Replace `split` with `flush`.

- **Token names:** tokens now follow one naming rule (see [Styling](styling.md)), so override the new
  names. Search your styles for the old ones.

  | Old                                                                                              | New                                                                                                                |
  | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
  | `--radius-sharp`                                                                                 | `--radius`                                                                                                         |
  | `--size-action-min-width`, `--size-action-icon`, `--margin-action-icon`                          | `--button-min-width`, `--button-icon-size`, `--button-icon-margin`                                                 |
  | `--size-media-height`                                                                            | `--card-media-height`                                                                                              |
  | `--padding-card`, `--padding-card-edge`, `--padding-card-join`, `--margin-card`                  | `--card-padding`, `--card-padding-edge`, `--card-padding-join`, `--card-margin`                                    |
  | `--padding-footer`, `--padding-footer-end`, `--gap-footer`, `--margin-footer-button`             | `--card-footer-padding`, `--card-footer-padding-end`, `--card-footer-gap`, `--card-footer-button-margin`           |
  | `--footer-button-grow`, `--border-footer`, `--border-footer-button`, `--border-footer-divider`   | `--card-footer-button-grow`, `--card-footer-border`, `--card-footer-button-border`, `--card-footer-divider-border` |
  | `--gap-accordion`, `--duration-accordion`                                                        | `--accordion-gap`, `--accordion-duration`                                                                          |
  | `--duration-skeleton`, `--duration-spinner`                                                      | `--skeleton-duration`, `--spinner-duration`                                                                        |
  | `--gap-list`, `--gap-form`                                                                       | `--list-gap`, `--form-gap`                                                                                         |
  | `--tab-border`, `--tabpanel-focus-shadow`, `--tabpanel-focus-outline`, `--tabpanel-focus-offset` | `--tabs-border`, `--tabs-panel-focus-shadow`, `--tabs-panel-focus-outline`, `--tabs-panel-focus-offset`            |
  | `--border-style-alt`                                                                             | `--border-outline-style`                                                                                           |
  | `--border-color-disabled`, `--border-color-invalid`                                              | `--color-border-disabled`, `--color-border-invalid`                                                                |
  | `--color-badge-shadow`                                                                           | `--shadow-color-badge`                                                                                             |
  | `--shadow-sm`, `--shadow-card`, `--shadow-card-focus`                                            | `--shadow-control`, `--shadow-raised`, `--card-focus-shadow`                                                       |
  | `--switch-thumb-color`                                                                           | `--switch-thumb-bg`                                                                                                |
  | `--toast-icon-block`, `--toast-icon-accent`                                                      | `--toast-icon-bg-accent`, `--toast-icon-fg-accent`                                                                 |
  | `--layout-title-fg`, `--font-sidebar-title`, `--tracking-title`                                  | `--layout-sidebar-title-fg`, `--layout-sidebar-title-font`, `--layout-sidebar-title-tracking`                      |

- **Removed tokens:** `--width-text`, `--width-mobile`, `--font-size-base` and `--layout-header-bg`
  were never used by a component.
- **Private variables:** the variables a component sets for itself (`--fill`, `--ratio`, `--block`,
  `--accent`, `--thumb-size`, `--badge-fill`, `--panel-*`, `--tip-origin`, `--stepper-width`,
  `--suffix-width`) now start with `--bd-`. They were never meant to be set.

### 0.3.0

- **Default theme:** `styles.css` no longer bundles Neo-Brutalism, and the default theme is now
  `base`. To keep the previous look, import `brutal-diamond/themes/neo-brutalism.css` or call
  `setTheme('neo-brutalism')`, see [Theming](theming.md).
- **Compound parts:** `Card`, `Accordion`, `Tabs` and `List` expose their parts as a namespace
  (`Card.Header`, `Accordion.Item`, `Tabs.Tab`, `List.Item`), and the flat exports are removed.
- **Select:** the `Select` export is replaced by the `Select.Root`, `.Trigger`, `.Content`, `.Group`
  and `.Item` parts.
- **Border width token:** the `--border-width` override is removed. Border widths are now plain
  per-size values (`--border-width-sm`, `-md`, `-thin`, `-thick`), so a page that set
  `--border-width` to change them must set those tokens instead. This one was not marked as breaking
  in the changelog.

Releases that are not listed here have no breaking changes.

## Upgrading

1. Read the changelog entries between your version and the target one.
2. Update the package: `npm install brutal-diamond@latest` (or the version you picked).
3. Run `npm run check` (or your type check). Removed exports and renamed props show up as type
   errors.
4. Look at the pages that use themes, modes or overridden tokens. Tokens are CSS custom properties,
   so a renamed token fails silently. Search your styles for the names listed in the changelog.
