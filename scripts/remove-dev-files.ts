import { globSync, rmSync } from 'node:fs';

/** Tests, stories and test and docs helpers that `svelte-package` copies into `dist` but consumers never need. */
const DEV_FILES = [
	'dist/**/*.test.*',
	'dist/**/*.stories.*',
	'dist/**/stories',
	'dist/**/tests',
	'dist/*/testing',
	'dist/*/docs'
];

for (const pattern of DEV_FILES) {
	for (const path of globSync(pattern)) {
		rmSync(path, { recursive: true, force: true });
	}
}
