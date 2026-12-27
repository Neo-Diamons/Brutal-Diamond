import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { deviceActions } from '#lib/testing/story/devices';
import { coveredByScrollbar } from '#lib/testing/story/scrollbar';
import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';
import preview from '../../../.storybook/preview';
import VirtualListUsage from '#lib/primitives/virtual-list/stories/VirtualListUsage.svelte';
import VirtualListUsageSource from '#lib/primitives/virtual-list/stories/VirtualListUsage.svelte?raw';
import VirtualListFullHeight from '#lib/primitives/virtual-list/stories/VirtualListFullHeight.svelte';
import VirtualListFullHeightSource from '#lib/primitives/virtual-list/stories/VirtualListFullHeight.svelte?raw';
import VirtualListComputedHeights from '#lib/primitives/virtual-list/stories/VirtualListComputedHeights.svelte';
import VirtualListComputedHeightsSource from '#lib/primitives/virtual-list/stories/VirtualListComputedHeights.svelte?raw';
import VirtualListShowcase from '#lib/primitives/virtual-list/stories/VirtualListShowcase.svelte';
import VirtualListShowcaseSource from '#lib/primitives/virtual-list/stories/VirtualListShowcase.svelte?raw';
import VirtualListLoadMore from '#lib/primitives/virtual-list/stories/VirtualListLoadMore.svelte';
import VirtualListLoadMoreSource from '#lib/primitives/virtual-list/stories/VirtualListLoadMore.svelte?raw';
import VirtualListLoadOnScroll from '#lib/primitives/virtual-list/stories/VirtualListLoadOnScroll.svelte';
import VirtualListLoadOnScrollSource from '#lib/primitives/virtual-list/stories/VirtualListLoadOnScroll.svelte?raw';
import VirtualListGroupedRows from '#lib/primitives/virtual-list/stories/VirtualListGroupedRows.svelte';
import VirtualListGroupedRowsSource from '#lib/primitives/virtual-list/stories/VirtualListGroupedRows.svelte?raw';

const keepsTheDomSmall = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const region = canvas.getByRole('region', { name: 'People' });
	const mounted = () => canvas.getAllByRole('button').length;

	await waitFor(() => expect(mounted()).toBeGreaterThan(0));
	await expect(mounted()).toBeLessThan(100);
	await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight * 50);
	await expect(coveredByScrollbar(region)).toHaveLength(0);

	region.scrollTo({ top: region.scrollHeight / 2 });
	await waitFor(() => expect(canvas.queryByText('Ada Lovelace')).toBeNull());
	await expect(mounted()).toBeLessThan(100);

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.getAllByText(/./).length).toBeGreaterThan(0));
	await expect(mounted()).toBeLessThan(100);

	region.scrollTo({ top: 0 });
	await waitFor(() => expect(region.scrollTop).toBe(0));
};

const groupedRows = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const region = canvas.getByRole('region', { name: 'Days' });

	await waitFor(() => expect(canvas.getByText(/^Day 1\b/)).toBeVisible());
	await expect(canvasElement.querySelectorAll('.card').length).toBeLessThan(80);
	await expect(coveredByScrollbar(region)).toHaveLength(0);

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.queryByText(/^Day 1\b/)).toBeNull());
	await expect(canvasElement.querySelectorAll('.card').length).toBeLessThan(80);

	region.scrollTo({ top: 0 });
	await waitFor(() => expect(region.scrollTop).toBe(0));

	const columnsShown = () => {
		const cards = canvasElement.querySelector('.days li > div');
		return cards ? getComputedStyle(cards).gridTemplateColumns.split(' ').length : 0;
	};
	await waitFor(() => expect(columnsShown()).toBeGreaterThan(3));
	const wide = columnsShown();
	canvasElement.style.width = '390px';

	try {
		await waitFor(() => expect(columnsShown()).toBeLessThan(wide));
		await expect(canvasElement.querySelectorAll('.card').length).toBeLessThan(120);
		await expect(canvas.getByText(/^Day 1\b/)).toBeVisible();
	} finally {
		canvasElement.style.width = '';
	}
};

const loadsOnClick = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const region = canvas.getByRole('region', { name: 'People' });

	await waitFor(() => expect(canvas.getByRole('heading', { name: 'People' })).toBeVisible());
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
	const region = canvas.getByRole('region', { name: 'People' });

	await waitFor(() => expect(canvas.getAllByRole('button').length).toBeGreaterThan(0));
	await expect(canvas.getByText('30 people')).toBeInTheDocument();

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.getByText('60 people')).toBeInTheDocument());

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.getByText('90 people')).toBeInTheDocument());
};

const skipsToTheEnd = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const region = canvas.getByRole('region');

	await waitFor(() => expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(0));
	await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);

	region.scrollTo({ top: region.scrollHeight });
	await waitFor(() => expect(canvas.queryAllByRole('listitem').length).toBeGreaterThan(0));
	await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);
	await waitFor(() =>
		expect(region.scrollHeight - region.scrollTop - region.clientHeight).toBeLessThan(2)
	);

	region.scrollTo({ top: 0 });
	await waitFor(() => expect(region.scrollTop).toBe(0));
};

const meta = preview.meta({
	title: 'Primitives/VirtualList',
	component: VirtualList,
	args: { estimate: '4rem', overscan: 5, variant: 'primary', ordered: false },
	argTypes: {
		estimate: { control: 'text' },
		overscan: { control: { type: 'number', min: 0, max: 50 } },
		variant: { control: 'inline-radio', options: ['primary', 'secondary'] },
		ordered: { control: 'boolean' }
	},
	parameters: {
		controls: { include: ['estimate', 'overscan', 'variant', 'ordered'] }
	}
});

export const Showcase = meta.story({
	...demo(VirtualListShowcase, VirtualListShowcaseSource, {
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	})
});

export const Usage = meta.story({ ...demo(VirtualListUsage, VirtualListUsageSource) });

Usage.test('interaction', keepsTheDomSmall);

export const FullHeight = meta.story({
	name: 'Full height',
	...demo(VirtualListFullHeight, VirtualListFullHeightSource)
});

FullHeight.test('interaction', keepsTheDomSmall);

export const ComputedHeights = meta.story({
	name: 'Computed heights',
	...demo(VirtualListComputedHeights, VirtualListComputedHeightsSource)
});

ComputedHeights.test('interaction', skipsToTheEnd);

export const LoadMore = meta.story({
	name: 'Load more',
	...demo(VirtualListLoadMore, VirtualListLoadMoreSource)
});

LoadMore.test('interaction', loadsOnClick);

export const LoadOnScroll = meta.story({
	name: 'Load on scroll',
	...demo(VirtualListLoadOnScroll, VirtualListLoadOnScrollSource)
});

LoadOnScroll.test('interaction', loadsOnScroll);

export const GroupedRows = meta.story({
	name: 'Grouped rows',
	...demo(VirtualListGroupedRows, VirtualListGroupedRowsSource, {
		docs: { canvas: { additionalActions: deviceActions() } }
	})
});

GroupedRows.test('interaction', groupedRows);
