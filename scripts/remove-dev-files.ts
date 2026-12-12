import { globSync, rmSync } from 'node:fs';

/** Tests, stories and test helpers that `svelte-package` copies into `dist` but consumers never need. */
const DEV_FILES = ['dist/**/*.test.*', 'dist/**/*.stories.*', 'dist/testing'];

for (const pattern of DEV_FILES) {
	for (const path of globSync(pattern)) {
		rmSync(path, { recursive: true, force: true });
	}
}
