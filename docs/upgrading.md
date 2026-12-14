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

### 0.5.0

- **Card and Confirmation:** the `split` prop of `Card.Footer` and `Confirmation` is renamed
  `flush`. Replace `split` with `flush`.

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
