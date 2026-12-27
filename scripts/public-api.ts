import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

export type Group = {
	/** Folder name under `src/primitives`. */
	name: string;
	/** Repo-relative paths of the files that expose a public API. */
	files: string[];
};

export type ApiDoc = {
	/** Repo-relative path of the file. */
	path: string;
	/** Usage examples written in the `@example` tags, as Svelte code. */
	examples: string[];
	/** Exported declarations with their JSDoc, without the examples. Empty when nothing is exported. */
	types: string;
};

export const ROOT = join(import.meta.dirname, '..');
export const PRIMITIVES = 'src/primitives';
export const THEME_API = 'src/styles/theming/theme.ts';

const IGNORED_ENTRY = /\.(test|stories)\.|^(testing|tests|internal|stories)$/;
const PUBLIC_FILE = /\.svelte(\.ts)?$/;
const DEFAULT_EXPORT = /\bdefault as (\w+)[^}]*\} from '\.\/(\w+\.svelte)'/g;
const DEFAULT_IMPORT = /^import (\w+) from '\.\/(\w+\.svelte)';/gm;
const NAMESPACE_EXPORT = /^export \* as (\w+) from '\.\/parts';/m;
const NAMESPACE_OBJECT = /^export const (\w+) = \{([\s\S]*?)^\};/m;
const NAMESPACE_ENTRY = /(\w+): (\w+)/g;
const MODULE_SCRIPT = /<script[^>]*\bmodule\b[^>]*>([\s\S]*?)^<\/script>/m;
const IMPORT = /^import [\s\S]*?;\n/gm;
const PRIVATE_BLOCK = /^(?:\/\*\*[\s\S]*?\*\/\n)?(?:const|class|function) /;
const EXAMPLE = /^ \*\n \* @example\n \* ```svelte\n([\s\S]*?) \* ```\n/gm;

/**
 * Reads a repo-relative text file.
 * @param path Repo-relative path of the file.
 * @returns The file content without surrounding whitespace.
 */
export function read(path: string): string {
	return readFileSync(join(ROOT, path), 'utf8').trim();
}

/**
 * Lists the entries of a folder, without tests, stories and helpers, sorted by name.
 * @param dir Repo-relative folder.
 * @returns The folder entries to document.
 */
function listEntries(dir: string) {
	return readdirSync(join(ROOT, dir), { withFileTypes: true })
		.filter((entry) => !IGNORED_ENTRY.test(entry.name))
		.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Lists the components and reactive modules of a folder, recursively.
 * @param dir Repo-relative folder.
 * @returns Repo-relative paths of the files that expose a public API.
 */
function listPublicFiles(dir: string): string[] {
	return listEntries(dir).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return listPublicFiles(path);
		return PUBLIC_FILE.test(entry.name) ? [path] : [];
	});
}

/**
 * Lists the component folders with their public files.
 * @returns One group per non-empty folder of `src/primitives`.
 */
export function listGroups(): Group[] {
	return listEntries(PRIMITIVES)
		.filter((entry) => entry.isDirectory())
		.map(({ name }) => ({ name, files: listPublicFiles(join(PRIMITIVES, name)) }))
		.filter(({ files }) => files.length > 0);
}

/**
 * Reads the components that the `index.ts` of a folder exports.
 * @param dir Repo-relative folder.
 * @returns Pairs of a repo-relative component path and its public name, such as `Card.Root`.
 */
function readExports(dir: string): [string, string][] {
	const index = read(join(dir, 'index.ts'));
	const namespace = NAMESPACE_EXPORT.exec(index)?.[1];

	if (namespace) {
		return [...read(join(dir, 'parts.ts')).matchAll(DEFAULT_EXPORT)].map(([, part, file]) => [
			join(dir, file),
			`${namespace}.${part}`
		]);
	}

	const direct = [...index.matchAll(DEFAULT_EXPORT)].map(([, name, file]): [string, string] => [
		join(dir, file),
		name
	]);
	const [, object, entries = ''] = NAMESPACE_OBJECT.exec(index) ?? [];
	const imports = new Map(
		[...index.matchAll(DEFAULT_IMPORT)].map(([, local, file]) => [local, join(dir, file)])
	);
	const parts = [...entries.matchAll(NAMESPACE_ENTRY)].flatMap(
		([, part, local]): [string, string][] => {
			const path = imports.get(local);
			return path ? [[path, `${object}.${part}`]] : [];
		}
	);

	return [...direct, ...parts];
}

/**
 * Names every component that users can import.
 * @param dir Repo-relative folder to search, recursively.
 * @returns The public name of each exported component, by repo-relative path.
 */
export function listComponentNames(dir = PRIMITIVES): Map<string, string> {
	const names = new Map(existsSync(join(ROOT, dir, 'index.ts')) ? readExports(dir) : []);

	for (const entry of listEntries(dir).filter((entry) => entry.isDirectory())) {
		for (const [path, name] of listComponentNames(join(dir, entry.name))) names.set(path, name);
	}

	return names;
}

/**
 * Extracts the source of the module script of a component.
 * @param source Content of a `.svelte` file.
 * @returns The module script, or an empty string when there is none.
 */
function readModuleScript(source: string): string {
	return MODULE_SCRIPT.exec(source)?.[1] ?? '';
}

/**
 * Removes the indentation, the imports and the private helpers of a module script.
 * @param script Source of a module script.
 * @returns The code that declares the exported API.
 */
function stripPrivateCode(script: string): string {
	const blocks = script
		.replace(/^\t/gm, '')
		.replace(IMPORT, '')
		.split(/\n{2,}/)
		.filter((block) => !PRIVATE_BLOCK.test(block));

	return blocks.join('\n\n').trim();
}

/**
 * Reads the public API of a file: a whole module, or the module script of a component without its
 * imports and private helpers.
 * @param path Repo-relative path of the file.
 * @returns The code that declares the exported API.
 */
function readApi(path: string): string {
	const source = read(path);
	if (extname(path) === '.ts') return source;

	const script = readModuleScript(source);
	return stripPrivateCode(script);
}

/**
 * Turns the body of an `@example` tag back into Svelte code.
 * @param body Comment lines of the example, with their ` * ` prefix.
 * @returns The Svelte source of the example.
 */
function unwrapExample(body: string): string {
	return body
		.replace(/^ \* ?/gm, '')
		.replaceAll('<\\/script>', '</script>')
		.trim();
}

/**
 * Reads the types and the usage examples of a file.
 * @param path Repo-relative path of the file.
 * @returns The documentation of the file.
 * @throws When an `@example` tag does not follow the expected format.
 */
export function readApiDoc(path: string): ApiDoc {
	const api = readApi(path);

	const types = api.replace(EXAMPLE, '');
	if (types.includes('@example')) {
		throw new Error(`${basename(path)}: malformed @example, expected a \`\`\`svelte block`);
	}

	const examples = [...api.matchAll(EXAMPLE)].map(([, body]) => unwrapExample(body));
	return { path, examples, types };
}
