# Contributing

Requires Node 24.22 or later 24.x, and npm 11.

```sh
npm install
npm run storybook      # component explorer on http://localhost:6006
npm test               # vitest (browser tests, via Playwright)
npm run test:coverage  # with coverage
npm run check          # svelte-check + compile every JSDoc @example
npm run lint           # prettier + eslint + stylelint
npm run format         # prettier --write
npm run build          # package to dist/ and run publint
```

Before opening a pull request, run `npm run format`, `npm run lint`, `npm run check` and
`npm test`.

Code follows the [conventions](conventions.md). Commits use
[Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `docs:`, `chore:`,
`ci:`); releases are automated, so don't edit `CHANGELOG.md` or the version by hand.
