import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Shell } from '#lib/primitives/layout/shell/index';
import { deviceActions } from '#lib/testing/story/devices';
import preview from '../../../../.storybook/preview';
import ShellShowcase from '#lib/primitives/layout/shell/stories/ShellShowcase.svelte';
import ShellShowcaseSource from '#lib/primitives/layout/shell/stories/ShellShowcase.svelte?raw';
import ShellCollapsedSidebar from '#lib/primitives/layout/shell/stories/ShellCollapsedSidebar.svelte';
import ShellCollapsedSidebarSource from '#lib/primitives/layout/shell/stories/ShellCollapsedSidebar.svelte?raw';
import ShellUsage from '#lib/primitives/layout/shell/stories/ShellUsage.svelte';
import ShellUsageSource from '#lib/primitives/layout/shell/stories/ShellUsage.svelte?raw';

const switchSection = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const rail = within(canvas.getByRole('navigation', { name: 'Sections' }));
	const dashboard = rail.getByRole('link', { name: 'Dashboard' });
	const projects = rail.getByRole('button', { name: 'Projects' });
	const settings = rail.getByRole('link', { name: 'Settings' });
	const toggle = canvas.getByRole('button', { name: 'Toggle navigation' });

	await expect(dashboard).toHaveAttribute('aria-current', 'page');
	await expect(dashboard).toHaveAttribute('aria-expanded', 'true');

	await userEvent.click(projects);
	await expect(projects).toHaveAttribute('aria-pressed', 'true');
	await expect(canvas.getByRole('link', { name: 'Checkout redesign' })).toBeVisible();
	await expect(dashboard).toHaveAttribute('aria-current', 'page');
	await expect(dashboard).toHaveAttribute('aria-expanded', 'false');

	await userEvent.click(settings);
	await expect(canvas.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
	await expect(settings).toHaveAttribute('aria-current', 'page');
	await expect(dashboard).not.toHaveAttribute('aria-current');

	await userEvent.click(dashboard);
	await expect(canvas.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
	await expect(dashboard).toHaveAttribute('aria-current', 'page');
	await expect(dashboard).toHaveAttribute('aria-expanded', 'true');

	await userEvent.click(toggle);
	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await userEvent.click(dashboard);
	await expect(toggle).toHaveAttribute('aria-expanded', 'true');
	await expect(dashboard).toHaveAttribute('aria-expanded', 'true');
	await userEvent.click(dashboard);
	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await expect(dashboard).toHaveAttribute('aria-expanded', 'false');

	await onNavbar(canvasElement);
};

const onNavbar = async (canvasElement: HTMLElement) => {
	const canvas = within(canvasElement);
	canvasElement.style.width = '390px';

	try {
		const bar = within(await canvas.findByRole('navigation', { name: 'Quick links' }));
		const dashboard = bar.getByRole('link', { name: 'Dashboard' });
		const projects = bar.getByRole('button', { name: 'Projects' });

		await expect(canvas.queryByRole('navigation', { name: 'Sections' })).toBeNull();
		await expect(dashboard).toHaveAttribute('aria-current', 'page');
		await expect(canvas.queryByRole('dialog', { name: 'Navigation' })).toBeNull();

		await userEvent.click(dashboard);
		const open = await canvas.findByRole('dialog', { name: 'Navigation' });
		await expect(open).toBeVisible();

		await userEvent.click(bar.getByRole('link', { name: 'Settings' }));
		await expect(canvas.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
		await expect(open).toHaveAttribute('inert');
		await expect(dashboard).not.toHaveAttribute('aria-current');

		await userEvent.click(dashboard);
		await expect(canvas.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
		await waitFor(() => expect(canvas.queryByRole('dialog', { name: 'Navigation' })).toBeNull());

		await userEvent.click(dashboard);
		const sheet = await canvas.findByRole('dialog', { name: 'Navigation' });
		await expect(sheet).toBeVisible();
		await expect(await within(sheet).findByRole('link', { name: 'Activity' })).toBeVisible();

		await userEvent.click(projects);
		await expect(
			await within(sheet).findByRole('link', { name: 'Checkout redesign' })
		).toBeVisible();
		await expect(projects).toHaveAttribute('aria-current', 'true');
		await expect(dashboard).not.toHaveAttribute('aria-current');

		await userEvent.click(dashboard);
		await expect(sheet).toHaveAttribute('inert');
		await userEvent.click(projects);
		await expect(sheet).not.toHaveAttribute('inert');

		await userEvent.keyboard('{Escape}');
		await expect(sheet).toHaveAttribute('inert');
		await expect(projects).toHaveFocus();
		await expect(projects).not.toHaveAttribute('aria-current');
		await expect(dashboard).toHaveAttribute('aria-current', 'page');
	} finally {
		canvasElement.style.width = '';
	}
};

const expand = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const toggle = canvas.getByRole('button', { name: 'Toggle navigation' });

	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await expect(canvas.queryByRole('navigation', { name: 'Navigation' })).toBeNull();
	await userEvent.click(toggle);
	await expect(toggle).toHaveAttribute('aria-expanded', 'true');
	await expect(await canvas.findByRole('navigation', { name: 'Navigation' })).toBeVisible();
};

const meta = preview.meta({
	title: 'Primitives/Layout/Shell',
	subcomponents: { 'Shell.Main': Shell.Main },
	component: Shell.Root,
	parameters: { layout: 'fullscreen' }
});

export const Showcase = meta.story({
	...demo(ShellShowcase, ShellShowcaseSource, {
		docs: { canvas: { additionalActions: deviceActions() } }
	})
});

export const Usage = meta.story({ ...demo(ShellUsage, ShellUsageSource) });

export const CollapsedSidebar = meta.story({
	name: 'Collapsed sidebar',
	...demo(ShellCollapsedSidebar, ShellCollapsedSidebarSource, {
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	})
});

CollapsedSidebar.test('interaction', expand);

export const WithoutNavbar = meta.story({
	name: 'Without navbar',
	...demo(ShellCollapsedSidebar, ShellCollapsedSidebarSource, {
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	}),
	globals: { viewport: { value: 'phone', isRotated: false } }
});

WithoutNavbar.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const rail = within(canvas.getByRole('navigation', { name: 'Sections' }));

	await expect(canvas.queryByRole('navigation', { name: 'Quick links' })).toBeNull();
	await expect(rail.getByRole('button', { name: 'Overview' })).toHaveAttribute(
		'aria-pressed',
		'false'
	);

	await userEvent.click(rail.getByRole('button', { name: 'Projects' }));
	await expect(await canvas.findByRole('link', { name: 'Checkout redesign' })).toBeVisible();
	await expect(rail.getByRole('button', { name: 'Projects' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

export const ShowcaseTest = meta.story({
	...demo(ShellShowcase, ShellShowcaseSource, {
		docs: { canvas: { additionalActions: deviceActions() } }
	}),
	tags: ['!dev', '!autodocs']
});

ShowcaseTest.test('interaction', switchSection);
