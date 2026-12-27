import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { deviceActions } from '#lib/testing/story/devices';
import { coveredByScrollbar } from '#lib/testing/story/scrollbar';
import VirtualGrid from '#lib/primitives/virtual-grid/VirtualGrid.svelte';
import preview from '../../../.storybook/preview';
import VirtualGridUsage from '#lib/primitives/virtual-grid/stories/VirtualGridUsage.svelte';
import VirtualGridUsageSource from '#lib/primitives/virtual-grid/stories/VirtualGridUsage.svelte?raw';
import VirtualGridShowcase from '#lib/primitives/virtual-grid/stories/VirtualGridShowcase.svelte';
import VirtualGridShowcaseSource from '#lib/primitives/virtual-grid/stories/VirtualGridShowcase.svelte?raw';
import VirtualGridFixedSize from '#lib/primitives/virtual-grid/stories/VirtualGridFixedSize.svelte';
import VirtualGridFixedSizeSource from '#lib/primitives/virtual-grid/stories/VirtualGridFixedSize.svelte?raw';
import VirtualGridLoadMore from '#lib/primitives/virtual-grid/stories/VirtualGridLoadMore.svelte';
import VirtualGridLoadMoreSource from '#lib/primitives/virtual-grid/stories/VirtualGridLoadMore.svelte?raw';
import VirtualGridLoadOnScroll from '#lib/primitives/virtual-grid/stories/VirtualGridLoadOnScroll.svelte';
import VirtualGridLoadOnScrollSource from '#lib/primitives/virtual-grid/stories/VirtualGridLoadOnScroll.svelte?raw';
import VirtualGridResponsiveColumns from '#lib/primitives/virtual-grid/stories/VirtualGridResponsiveColumns.svelte';
import VirtualGridResponsiveColumnsSource from '#lib/primitives/virtual-grid/stories/VirtualGridResponsiveColumns.svelte?raw';

const columnsShown = (canvasElement: HTMLElement): number => {
	const cells = within(canvasElement).getAllByRole('listitem');
	return new Set(cells.map((cell) => cell.style.insetInlineStart)).size;
};

const adaptsToTheWidth = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	await waitFor(() => expect(columnsShown(canvasElement)).toBeGreaterThan(2));
	canvasElement.style.width = '390px';

	try {
		await waitFor(() => expect(columnsShown(canvasElement)).toBe(1));
		await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);

		canvasElement.style.width = '834px';
		await waitFor(() => expect(columnsShown(canvasElement)).toBe(3));
	} finally {
		canvasElement.style.width = '';
	}
};

const keepsTheDomSmall = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const region = canvas.getByRole('region', { name: 'Photos' });
	const mounted = () => canvas.getAllByRole('listitem').length;

	await waitFor(() => expect(mounted()).toBeGreaterThan(0));
	await expect(mounted()).toBeLessThan(100);

	const clipped = Array.from(canvasElement.querySelectorAll('.card-content')).filter(
		(content) => content.scrollHeight > content.clientHeight
	);
	await expect(clipped).toHaveLength(0);
	await expect(coveredByScrollbar(region)).toHaveLength(0);

	region.scrollTo({ top: region.scrollHeight / 2 });
	await waitFor(() => expect(canvas.queryByText('Photo 1')).toBeNull());
	await expect(mounted()).toBeLessThan(100);

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.getByText('Photo 5000')).toBeInTheDocument());

	region.scrollTo({ top: 0 });
	await waitFor(() => expect(region.scrollTop).toBe(0));
};

const fixedSize = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const region = canvas.getByRole('region', { name: 'Tiles' });

	await waitFor(() => expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(0));
	await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.getByText('Tile 100000')).toBeInTheDocument());
	await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);

	region.scrollTo({ top: 0 });
	await waitFor(() => expect(region.scrollTop).toBe(0));
};

const loadsOnClick = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const region = canvas.getByRole('region', { name: 'Photos' });

	await waitFor(() => expect(canvas.getByRole('heading', { name: 'Photos' })).toBeVisible());
	await waitFor(() => expect(region.scrollHeight).toBeGreaterThan(region.clientHeight));
	region.scrollTo({ top: region.scrollHeight });
	const button = await canvas.findByRole('button', { name: /Load more/ });
	await waitFor(() => expect(button).toBeVisible());
	const before = region.scrollHeight;

	await userEvent.click(button);
	await waitFor(() => expect(region.scrollHeight).toBeGreaterThan(before));
};

const loadsOnScroll = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const region = canvas.getByRole('region', { name: 'Photos' });

	await waitFor(() => expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(0));
	await expect(canvas.getByText('30 photos')).toBeInTheDocument();

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.getByText('60 photos')).toBeInTheDocument());

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.getByText('90 photos')).toBeInTheDocument());
};

const meta = preview.meta({
	title: 'Primitives/VirtualGrid',
	component: VirtualGrid,
	args: { columns: 3, overscan: 600 },
	argTypes: {
		columns: { control: { type: 'number', min: 1, max: 6 } },
		overscan: { control: { type: 'number', min: 0, max: 2000 } }
	},
	parameters: { controls: { include: ['columns', 'overscan'] } }
});

export const Showcase = meta.story({
	...demo(VirtualGridShowcase, VirtualGridShowcaseSource, {
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	})
});

export const Usage = meta.story({
	...demo(VirtualGridUsage, VirtualGridUsageSource, {
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	})
});

Usage.test('interaction', keepsTheDomSmall);

export const FixedSize = meta.story({
	name: 'Fixed size',
	...demo(VirtualGridFixedSize, VirtualGridFixedSizeSource, {
		docs: { canvas: { additionalActions: deviceActions() } }
	})
});

FixedSize.test('interaction', fixedSize);

export const LoadMore = meta.story({
	name: 'Load more',
	...demo(VirtualGridLoadMore, VirtualGridLoadMoreSource, {
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	})
});

LoadMore.test('interaction', loadsOnClick);

export const LoadOnScroll = meta.story({
	name: 'Load on scroll',
	...demo(VirtualGridLoadOnScroll, VirtualGridLoadOnScrollSource, {
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	})
});

LoadOnScroll.test('interaction', loadsOnScroll);

export const ResponsiveColumns = meta.story({
	name: 'Responsive columns',
	...demo(VirtualGridResponsiveColumns, VirtualGridResponsiveColumnsSource, {
		docs: { canvas: { additionalActions: deviceActions() } }
	})
});

ResponsiveColumns.test('interaction', adaptsToTheWidth);
