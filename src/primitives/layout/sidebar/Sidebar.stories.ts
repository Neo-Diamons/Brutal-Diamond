import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
import preview from '../../../../.storybook/preview';
import SidebarShowcase from '#lib/primitives/layout/sidebar/stories/SidebarShowcase.svelte';
import SidebarShowcaseSource from '#lib/primitives/layout/sidebar/stories/SidebarShowcase.svelte?raw';
import SidebarUsage from '#lib/primitives/layout/sidebar/stories/SidebarUsage.svelte';
import SidebarUsageSource from '#lib/primitives/layout/sidebar/stories/SidebarUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Layout/Sidebar',
	component: SidebarRoot,
	parameters: { layout: 'fullscreen' }
});

export const Showcase = meta.story({
	...demo(SidebarShowcase, SidebarShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(SidebarUsage, SidebarUsageSource) });

export const ShowcaseTest = meta.story({
	...demo(SidebarShowcase, SidebarShowcaseSource, { controls: { disable: true } }),
	tags: ['!dev', '!autodocs']
});

ShowcaseTest.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const labels = canvas.getByRole('button', { name: 'Saved views' });

	await userEvent.click(labels);

	await expect(labels).toHaveAttribute('aria-expanded', 'false');
});
