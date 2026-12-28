import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import {
	listComponentNames,
	listGroups,
	read,
	readApiDoc,
	ROOT,
	THEME_API,
	type ApiDoc
} from './public-api.ts';

type PackageInfo = {
	/** Package name on npm. */
	name: string;
	/** Version being published. */
	version: string;
	/** One-line summary of the library. */
	description: string;
	/** Where the sources are hosted. */
	repository: {
		/** Git URL of the repository. */
		url: string;
	};
};

const TITLE = 'Brutal Diamond';
const OUTPUT_DIR = 'dist';
const PERSIST_API = 'src/styles/theming/persist.ts';
const MESSAGES_API = 'src/utils/i18n/messages.svelte.ts';
const INTRO =
	'Import components from `brutal-diamond` and the base styles from `brutal-diamond/styles.css`. Every component accepts a `class` and the native attributes of its element.';

type GroupDoc = {
	/** Folder name under `src/primitives`. */
	name: string;
	/** Documentation of the public files of the folder. */
	docs: ApiDoc[];
};

const GUIDE_PAGES = [
	'docs/getting-started.md',
	'docs/components.md',
	'docs/theming.md',
	'docs/styling.md'
];
const HEADING = /^(#{1,5}) /gm;
const RELATIVE_LINK = /\]\((?!https?:|#)([^)\s]+)\)/g;
const PROPS_PREFIX = /^Props of `[\w.]+`[,:]?\s*(?:which )?/;

/**
 * Joins Markdown sections with a blank line and ends the file with a newline.
 * @param sections Markdown sections.
 * @returns The content of the file.
 */
function joinSections(sections: string[]): string {
	return `${sections.join('\n\n')}\n`;
}

/**
 * Reads the JSDoc written above the props type of a component.
 * @param types Exported declarations of a component file.
 * @param name Name of the component.
 * @returns The comment text without its `*` prefixes, or an empty string.
 */
function readPropsComment(types: string, name: string): string {
	const comment = new RegExp(`/\\*\\*((?:(?!\\*/)[\\s\\S])*)\\*/\\s*export type ${name}Props\\b`);
	return comment.exec(types)?.[1] ?? '';
}

/**
 * Keeps the first sentence of a text, capitalised.
 * @param text Text on a single line.
 * @returns The first sentence.
 */
function firstSentence(text: string): string {
	const sentence = /^.*?\.(?:\s|$)/.exec(text)?.[0].trim() ?? text;
	return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

/**
 * Summarises a component in one sentence, taken from the JSDoc of its props type.
 * @param doc Documentation of a component file.
 * @returns The first sentence of the description, capitalised.
 */
function summarize({ path, types }: ApiDoc): string {
	const comment = readPropsComment(types, basename(path, '.svelte'));

	const text = comment
		.replace(/^\s*\* ?/gm, '')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(PROPS_PREFIX, '');

	return firstSentence(text);
}

/**
 * Renders the usage examples and the types of a file under a heading.
 * @param doc Documentation of the file.
 * @param level Heading level.
 * @param title Heading text. Defaults to the file name.
 * @returns The Markdown section, or an empty string when the file exports nothing.
 */
function renderDoc(
	{ path, examples, types }: ApiDoc,
	level: number,
	title = basename(path)
): string {
	if (!types) return '';

	const heading = `${'#'.repeat(level)} ${title}`;
	const exampleBlocks = examples.map((example) => `\`\`\`svelte\n${example}\n\`\`\``);
	const typesBlock = `\`\`\`ts\n${types}\n\`\`\``;

	return [heading, ...exampleBlocks, typesBlock].join('\n\n');
}

/**
 * Lists the components as links to their published sources.
 * @param docs Documentation of every public file.
 * @param names Public name of each exported component, by path.
 * @param cdn Base URL of the published package.
 * @returns One Markdown list item per exported component.
 */
function listComponentLinks(docs: ApiDoc[], names: Map<string, string>, cdn: string): string[] {
	return docs.flatMap((doc) => {
		const name = names.get(doc.path);
		if (!name) return [];

		const url = `${cdn}/${doc.path.replace(/^src\//, 'dist/src/')}`;
		return [`- [${name}](${url}): ${summarize(doc)}`];
	});
}

/**
 * Builds the short index that links to the published sources.
 * @param groups Documentation of each component folder.
 * @param pkg Content of `package.json`.
 * @returns The content of `llms.txt`.
 */
function buildIndex(groups: GroupDoc[], pkg: PackageInfo): string {
	const cdn = `https://unpkg.com/${pkg.name}@${pkg.version}`;
	const components = listComponentLinks(
		groups.flatMap(({ docs }) => docs),
		listComponentNames(),
		cdn
	);
	const themeApiUrl = `${cdn}/${THEME_API.replace(/^src\//, 'dist/types/').replace(/\.ts$/, '.d.ts')}`;

	const docLinks = [
		`- [Full documentation](${cdn}/dist/llms-full.txt): usage guide, props and examples of every component`,
		`- [README](${cdn}/README.md): installation and quick start`
	];
	const themeLinks = [`- [Theme API](${themeApiUrl}): read and set the theme and colour mode`];

	return joinSections([
		`# ${TITLE}`,
		`> ${pkg.description}`,
		INTRO,
		'## Docs',
		docLinks.join('\n'),
		'## Components',
		components.join('\n'),
		'## Theming',
		themeLinks.join('\n')
	]);
}

/**
 * Reads the consumer pages of `docs/` as one usage guide, one heading level deeper. Their relative
 * links point to GitHub, at the tag of the published version.
 * @param pkg Content of `package.json`.
 * @returns The Markdown of the guide.
 */
function readGuide({ repository, version }: PackageInfo): string {
	const base = repository.url.replace(/^git\+|\.git$/g, '');
	const pages = GUIDE_PAGES.map((page) =>
		read(page)
			.replace(HEADING, '$1# ')
			.replace(RELATIVE_LINK, (_, target: string) => {
				const url = new URL(target, `${base}/blob/v${version}/${page}`);
				return `](${url.href})`;
			})
	);
	return joinSections(pages).trim();
}

/**
 * Renders the API of every file of a component folder under its name.
 * @param group Documentation of the folder.
 * @param names Public name of each exported component, by path.
 * @returns The Markdown sections, folder heading first.
 */
function renderGroup({ name, docs }: GroupDoc, names: Map<string, string>): string[] {
	const sections = docs.map((doc) => renderDoc(doc, 4, names.get(doc.path))).filter(Boolean);
	return [`### ${name}`, ...sections];
}

/**
 * Builds the single-file documentation: usage guide and the API of every component.
 * @param groups Documentation of each component folder.
 * @param pkg Content of `package.json`.
 * @returns The content of `llms-full.txt`.
 */
function buildFull(groups: GroupDoc[], pkg: PackageInfo): string {
	const names = listComponentNames();

	return joinSections([
		`# ${TITLE}`,
		`> ${pkg.description}`,
		readGuide(pkg),
		'## Components API',
		...groups.flatMap((group) => renderGroup(group, names)),
		'## Theming API',
		renderDoc(readApiDoc(THEME_API), 3),
		renderDoc(readApiDoc(PERSIST_API), 3),
		'## Messages API',
		renderDoc(readApiDoc(MESSAGES_API), 3)
	]);
}

/** Writes `llms.txt` and `llms-full.txt` in the folder that is published to npm. */
function main(): void {
	const pkg: PackageInfo = JSON.parse(read('package.json'));
	const groups = listGroups().map(({ name, files }) => ({ name, docs: files.map(readApiDoc) }));
	const outputDir = join(ROOT, OUTPUT_DIR);

	mkdirSync(outputDir, { recursive: true });
	writeFileSync(join(outputDir, 'llms.txt'), buildIndex(groups, pkg));
	writeFileSync(join(outputDir, 'llms-full.txt'), buildFull(groups, pkg));
}

main();
