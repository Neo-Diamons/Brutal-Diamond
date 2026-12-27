import { createElement, type FC, type ReactElement } from 'react';
import { AnchorMdx, CodeOrSourceMdx, HeadersMdx, Markdown } from '@storybook/addon-docs/blocks';

const repository = 'https://github.com/Neo-Diamons/Brutal-Diamond/blob/main/';

const pages: Record<string, string> = {
	'README.md': 'introduction',
	'getting-started.md': 'getting-started',
	'components.md': 'components',
	'styling.md': 'styling',
	'theming.md': 'theming',
	'upgrading.md': 'upgrading',
	'CHANGELOG.md': 'changelog',
	'contributing.md': 'contributing',
	'conventions.md': 'conventions'
};

/**
 * Points a link between Markdown files to the matching docs page, and a link to any other file of
 * the repository to GitHub.
 *
 * @param target - Target of a relative link, such as `../CHANGELOG.md` or `styling.md#fonts`.
 */
const resolveLink = (target: string): string => {
	const [path = '', anchor] = target.split('#');
	const file = path.slice(path.lastIndexOf('/') + 1);
	const page = pages[file];
	if (!page) return repository + path.replace(/^(\.\.?\/)+/, '');

	const hash = anchor ? `#${anchor}` : '';
	return `?path=/docs/docs-${page}--docs${hash}`;
};

const Code = CodeOrSourceMdx as FC<Record<string, unknown>>;

/** Code blocks are dark, as on the component pages, for which the highlight colours are chosen. */
const DarkCode: FC<Record<string, unknown>> = (props) =>
	createElement(Code, { ...props, dark: true });

const options = {
	forceBlock: true,
	overrides: { ...HeadersMdx, a: AnchorMdx, code: DarkCode }
};

/**
 * A docs page showing a Markdown file of the repository, so that the text is written only once.
 *
 * @param props - Holds the content of the file, imported with `?raw`.
 */
export function Guide({ source }: { source: string }): ReactElement {
	const linked = source.replace(
		/\]\((?!https?:|#)([^)\s]+)\)/g,
		(_, target: string) => `](${resolveLink(target)})`
	);

	return createElement(Markdown, { options }, linked);
}
