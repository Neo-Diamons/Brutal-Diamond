import { defineConfig, type TestProjectConfiguration } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

export default defineConfig({
	logLevel: process.env.VITEST ? 'warn' : 'info',
	plugins: [svelte({ configFile: false })],
	optimizeDeps: { include: ['axe-core'], exclude: ['phosphor-svelte'] },
	test: {
		coverage: {
			provider: 'v8',
			reporter: ['text-summary', 'html', 'json-summary'],
			thresholds: { statements: 95, branches: 95, functions: 95, lines: 95 },
			include: ['src/**/*.{ts,svelte}'],
			exclude: ['src/**/*.{test,stories}.*', 'src/**/index.ts', 'src/index.ts']
		},
		expect: {
			requireAssertions: true
		},
		projects: [
			{
				extends: true,
				test: {
					name: 'client',
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [
							{
								browser: 'chromium',
								headless: true
							}
						]
					},
					include: ['src/**/*.test.{js,ts}'],
					exclude: ['src/**/*.ssr.test.ts']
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
						provider: playwright({}),
						instances: [
							{
								browser: 'chromium'
							}
						]
					}
				}
			},
			...(process.env.VITEST_STORYBOOK
				? []
				: (['base', 'neo-brutalism', 'outline'].flatMap((theme) =>
						['light', 'dark'].map((mode) => ({
							extends: true,
							define: {
								'import.meta.env.VITE_STORYBOOK_THEME': JSON.stringify(theme),
								'import.meta.env.VITE_STORYBOOK_MODE': JSON.stringify(mode)
							},
							plugins: [
								storybookTest({
									configDir: path.join(import.meta.dirname, '.storybook')
								})
							],
							test: {
								name: `storybook-${theme}-${mode}`,
								browser: {
									enabled: true,
									headless: true,
									provider: playwright({}),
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
