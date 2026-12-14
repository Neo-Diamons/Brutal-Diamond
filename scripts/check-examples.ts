import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import { listGroups, readApiDoc, ROOT } from './public-api.ts';

type Example = {
	/** Name of the generated component file. */
	file: string;
	/** Svelte source of the example. */
	code: string;
};

const WORKSPACE = join(ROOT, '.examples');
const TSCONFIG_PATH = join(WORKSPACE, 'tsconfig.json');
const TSCONFIG = {
	extends: '../tsconfig.json',
	compilerOptions: { paths: { 'brutal-diamond': ['../src/index.ts'], '#lib/*': ['../src/*'] } },
	include: ['./*.svelte']
};

/**
 * Collects the `@example` blocks of every public file.
 * @returns One example per block, named after the file it documents.
 */
function listExamples(): Example[] {
	const docs = listGroups().flatMap(({ files }) => files.map(readApiDoc));

	return docs.flatMap(({ path, examples }) =>
		examples.map((code, index) => ({ file: `${basename(path)}.${index + 1}.svelte`, code }))
	);
}

/**
 * Recreates the temporary workspace that holds one component per example.
 * @param examples Examples to write.
 */
function writeWorkspace(examples: Example[]): void {
	rmSync(WORKSPACE, { recursive: true, force: true });
	mkdirSync(WORKSPACE, { recursive: true });

	writeFileSync(TSCONFIG_PATH, JSON.stringify(TSCONFIG));
	for (const { file, code } of examples) {
		writeFileSync(join(WORKSPACE, file), `${code}\n`);
	}
}

/**
 * Runs `svelte-check` on the temporary workspace.
 * @returns The exit code of `svelte-check`.
 */
function runSvelteCheck(): number {
	const args = ['svelte-check', '--workspace', WORKSPACE, '--tsconfig', TSCONFIG_PATH];
	const { status } = spawnSync('npx', args, { cwd: ROOT, stdio: 'inherit' });

	return status ?? 1;
}

/**
 * Type-checks the examples, importing `brutal-diamond` from the sources.
 * @returns The exit code of `svelte-check`.
 */
function checkExamples(): number {
	const examples = listExamples();
	writeWorkspace(examples);

	console.log(`Checking ${examples.length} examples`);
	const status = runSvelteCheck();

	rmSync(WORKSPACE, { recursive: true, force: true });
	return status;
}

process.exitCode = checkExamples();
