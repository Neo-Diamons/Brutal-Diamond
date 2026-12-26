import { defineConfig, type TestProjectConfiguration } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

process.setMaxListeners(20);

const browserProvider = () => playwright({ contextOptions: { reducedMotion: 'reduce' } });

const logicProject = 'storybook-neo-brutalism-light';

const withoutPlay = () => ({
	name: 'bd-without-play',
	enforce: 'pre' as const,
	transform(code: string, id: string) {
		if (!id.endsWith('.stories.svelte')) return;
		return code.replace(/(\s)play=\{/g, '$1data-without-play={');
	}
});

const serialTests = ['src/primitives/toast/Toast.test.ts'];

export default defineConfig({
	logLevel: process.env.VITEST ? 'warn' : 'info',
	plugins: [svelte({ configFile: false })],
	optimizeDeps: { include: ['axe-core'], exclude: ['phosphor-svelte'] },
	test: {
		maxWorkers: 4,
		coverage: {
			provider: 'v8',
			reporter: ['text-summary', 'html', 'json-summary'],
			thresholds: { statements: 99, branches: 99, functions: 99, lines: 99 },
			include: ['src/**/*.{ts,svelte}'],
			exclude: [
				'src/**/*.{test,stories}.*',
				'src/testing/**',
				'src/docs/**',
				'src/**/index.ts',
				'src/index.ts'
			]
		},
		expect: {
			requireAssertions: true,
			poll: { timeout: 5000 }
		},
		projects: [
			{
				extends: true,
				test: {
					name: 'client',
					retry: 2,
					browser: {
						enabled: true,
						provider: browserProvider(),
						instances: [
							{
								browser: 'chromium',
								headless: true
							}
						]
					},
					include: ['src/**/*.test.{js,ts}'],
					exclude: ['src/**/*.ssr.test.ts', ...serialTests]
				}
			},
			{
				extends: true,
				test: {
					name: 'client-serial',
					fileParallelism: false,
					sequence: { groupOrder: 1 },
					browser: {
						enabled: true,
						provider: browserProvider(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: serialTests
				}
			},
			{
				extends: true,
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.ssr.test.ts']
				}
			},
			...(process.env.VITEST_STORYBOOK
				? ([
						{
							extends: true,
							plugins: [
								storybookTest({
									configDir: path.join(import.meta.dirname, '.storybook')
								})
							],
							test: {
								name: 'storybook',
								browser: {
									enabled: true,
									headless: true,
									provider: browserProvider(),
									instances: [
										{
											browser: 'chromium'
										}
									]
								}
							}
						}
					] satisfies TestProjectConfiguration[])
				: (['base', 'modern', 'neo-brutalism', 'outline'].flatMap((theme) =>
						['light', 'dark'].map((mode) => ({
							extends: true,
							define: {
								'import.meta.env.VITE_STORYBOOK_THEME': JSON.stringify(theme),
								'import.meta.env.VITE_STORYBOOK_MODE': JSON.stringify(mode)
							},
							plugins: [
								...(`storybook-${theme}-${mode}` === logicProject ? [] : [withoutPlay()]),
								storybookTest({
									configDir: path.join(import.meta.dirname, '.storybook')
								})
							],
							test: {
								name: `storybook-${theme}-${mode}`,
								browser: {
									enabled: true,
									headless: true,
									provider: browserProvider(),
									instances: [
										{
											browser: 'chromium'
										}
									]
								}
							}
						}))
					) satisfies TestProjectConfiguration[]))
		]
	}
});
