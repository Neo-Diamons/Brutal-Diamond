import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
import preview from '../../../../.storybook/preview';
import SidebarDefault from '#lib/primitives/layout/sidebar/stories/SidebarDefault.svelte';
import SidebarDefaultSource from '#lib/primitives/layout/sidebar/stories/SidebarDefault.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Layout/Sidebar',
	component: SidebarRoot,
	parameters: { layout: 'fullscreen' }
});

export const Default = meta.story({ ...demo(SidebarDefault, SidebarDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const labels = canvas.getByRole('button', { name: 'Saved views' });

	await userEvent.click(labels);

	await expect(labels).toHaveAttribute('aria-expanded', 'false');
});
