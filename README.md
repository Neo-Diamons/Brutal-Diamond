<p align="center">
	<img src="https://raw.githubusercontent.com/Neo-Diamons/Brutal-Diamond/cover/cover.png" alt="Brutal Diamond, a Svelte 5 component library" width="100%" />
</p>

# Brutal Diamond

[Svelte 5](https://svelte.dev) component library built on design tokens, with a neo-brutalist theme and a clean base theme.

## Features

- **Svelte 5** components, individually exported and tree-shakeable
- **Design tokens** as CSS custom properties, scoped in CSS cascade layers (`bd.tokens`, `bd.density`, `bd.base`, `bd.components`), see [Styling](docs/styling.md)
- **Themes and colour modes**: Base (default), Neo-Brutalism, Modern and Outline; light and dark. Your
  app only ships the ones it imports, see [Theming](docs/theming.md)
- **Accessible**: ARIA-driven states, axe checks and WCAG contrast tests on the tokens, `prefers-reduced-motion` and right-to-left layouts respected
- **Typed**: every component exports its props and variant types
- **SvelteKit and SSR ready**, see [Getting started](docs/getting-started.md#server-rendering-and-sveltekit)
- **AI friendly**: `llms.txt` and `llms-full.txt` ship in the package with every component's props and examples

## Installation

```sh
npm install brutal-diamond
```

Requires `svelte@^5.56`. No font is included; the recommended one is Karla
(see [Fonts](docs/styling.md#fonts)).

## Documentation

Browse every component live in the [Storybook](https://brutal-diamond.diamons.fr/).

| Page                                       | Content                                           |
| ------------------------------------------ | ------------------------------------------------- |
| [Getting started](docs/getting-started.md) | Setup and first components                        |
| [Components](docs/components.md)           | Every component, by group                         |
| [Styling](docs/styling.md)                 | Tokens, overrides, scoping and custom themes      |
| [Theming](docs/theming.md)                 | Themes, colour modes and their helpers            |
| [Upgrading](docs/upgrading.md)             | Versioning, changelog and breaking changes        |
| [Contributing](docs/contributing.md)       | Commands, checks and commit rules                 |
| [Conventions](docs/conventions.md)         | Structure, props, styles, tests, JSDoc and naming |

## Changelog

Release notes are generated at each release: see [CHANGELOG.md](CHANGELOG.md) and the
[GitHub releases](https://github.com/Neo-Diamons/Brutal-Diamond/releases). Breaking changes and how
to migrate are in [Upgrading](docs/upgrading.md).

## License

[MIT](LICENSE.md) © [Diamons](https://github.com/Neo-Diamons)
