import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import { listGroups, read, readApiDoc, ROOT, THEME_API, type ApiDoc } from './public-api.ts';

type PackageInfo = {
	/** Package name on npm. */
	name: string;
	/** Version being published. */
	version: string;
	/** One-line summary of the library. */
	description: string;
};

const TITLE = 'Brutal Diamond';
const OUTPUT_DIR = 'dist';
const INTRO =
	'Import components from `brutal-diamond` and the base styles from `brutal-diamond/styles.css`. Every component accepts a `class` and the native attributes of its element.';

type GroupDoc = {
	/** Folder name under `src/primitives`. */
	name: string;
	/** Documentation of the public files of the folder. */
	docs: ApiDoc[];
};

const README_TITLE = /^# .*\n+/;
const README_CONTRIBUTOR_PART = /\n## Development[\s\S]*$/;
const README_STORYBOOK_NOTE = /Browse them all.*\n\n/;
const PROPS_PREFIX = /^Props of `\w+`[,:]?\s*/;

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
 * @returns The Markdown section, or an empty string when the file exports nothing.
 */
function renderDoc({ path, examples, types }: ApiDoc, level: number): string {
	if (!types) return '';

	const heading = `${'#'.repeat(level)} ${basename(path)}`;
	const exampleBlocks = examples.map((example) => `\`\`\`svelte\n${example}\n\`\`\``);
	const typesBlock = `\`\`\`ts\n${types}\n\`\`\``;

	return [heading, ...exampleBlocks, typesBlock].join('\n\n');
}

/**
 * Lists the components as links to their published sources.
 * @param docs Documentation of every public file.
 * @param cdn Base URL of the published package.
 * @returns One Markdown list item per component.
 */
function listComponentLinks(docs: ApiDoc[], cdn: string): string[] {
	return docs
		.filter(({ path }) => path.endsWith('.svelte'))
		.map((doc) => {
			const name = basename(doc.path, '.svelte');
			const url = `${cdn}/${doc.path.replace(/^src\//, 'dist/')}`;
			return `- [${name}](${url}): ${summarize(doc)}`;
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
		cdn
	);
	const themeApiUrl = `${cdn}/${THEME_API.replace(/^src\//, 'dist/').replace(/\.ts$/, '.d.ts')}`;

	const docLinks = [
		`- [Full documentation](${cdn}/dist/llms-full.txt): usage guide, props and examples of every component`,
		`- [README](${cdn}/README.md): installation and theming`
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
 * Reads the README as a usage guide, without the title and the contributor sections.
 * @returns The Markdown of the guide.
 */
function readGuide(): string {
	return read('README.md')
		.replace(README_TITLE, '')
		.replace(README_CONTRIBUTOR_PART, '')
		.replace(README_STORYBOOK_NOTE, '');
}

/**
 * Renders the API of every file of a component folder under its name.
 * @param group Documentation of the folder.
 * @returns The Markdown sections, folder heading first.
 */
function renderGroup({ name, docs }: GroupDoc): string[] {
	const sections = docs.map((doc) => renderDoc(doc, 4)).filter(Boolean);
	return [`### ${name}`, ...sections];
}

/**
 * Builds the single-file documentation: usage guide and the API of every component.
 * @param groups Documentation of each component folder.
 * @param pkg Content of `package.json`.
 * @returns The content of `llms-full.txt`.
 */
function buildFull(groups: GroupDoc[], pkg: PackageInfo): string {
	return joinSections([
		`# ${TITLE}`,
		`> ${pkg.description}`,
		readGuide(),
		'## Components API',
		...groups.flatMap(renderGroup),
		'## Theming API',
		renderDoc(readApiDoc(THEME_API), 3)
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
