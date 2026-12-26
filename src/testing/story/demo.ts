import type { Parameters } from '@storybook/svelte-vite';
import type { Component } from 'svelte';

/**
 * Renders a story with a demo component and shows the source of that component on the docs page,
 * where Storybook would otherwise print the story's `render` function.
 *
 * The result is typed as if it set `args`, because the demo provides the props that a story would
 * otherwise have to set. Spread it first, so that the story's own `args` still apply.
 *
 * @param Demo - Component that renders the story. It receives the args of the story.
 * @param code - Source of the demo component, imported with `?raw`.
 * @param parameters - Other parameters of the story.
 */
export const demo = (
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	Demo: Component<any>,
	code: string,
	parameters: Parameters = {}
) =>
	({
		render: (args: unknown) => ({ Component: Demo, props: args }),
		parameters: {
			...parameters,
			docs: { ...parameters.docs, source: { ...parameters.docs?.source, code } }
		}
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
	}) as unknown as { render: any; parameters: Parameters; args: any };
