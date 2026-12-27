import { demo } from '#lib/testing/story/demo';
import { expect, fn, userEvent, within } from 'storybook/test';
import Pagination from '#lib/primitives/pagination/Pagination.svelte';
import preview from '../../../.storybook/preview';
import PaginationControls from '#lib/primitives/pagination/stories/PaginationControls.svelte';
import PaginationControlsSource from '#lib/primitives/pagination/stories/PaginationControls.svelte?raw';
import PaginationRanges from '#lib/primitives/pagination/stories/PaginationRanges.svelte';
import PaginationRangesSource from '#lib/primitives/pagination/stories/PaginationRanges.svelte?raw';
import PaginationShowcase from '#lib/primitives/pagination/stories/PaginationShowcase.svelte';
import PaginationShowcaseSource from '#lib/primitives/pagination/stories/PaginationShowcase.svelte?raw';
import PaginationStates from '#lib/primitives/pagination/stories/PaginationStates.svelte';
import PaginationStatesSource from '#lib/primitives/pagination/stories/PaginationStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Pagination',
	component: Pagination,
	argTypes: {
		page: { control: 'number' },
		pageCount: { control: 'number' },
		siblingCount: { control: 'number' },
		boundaryCount: { control: 'number' },
		showEllipsis: { control: 'boolean' },
		showFirstLast: { control: 'boolean' },
		showPrevNext: { control: 'boolean' },
		skip: { control: 'number' },
		disabled: { control: 'boolean' }
	},
	args: { page: 1, pageCount: 10, onpagechange: fn() }
});

export const Showcase = meta.story({
	...demo(PaginationShowcase, PaginationShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ args, canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Page 3' }));
	await expect(args.onpagechange).toHaveBeenCalledWith(3);
	await expect(canvas.getByRole('button', { name: 'Page 3' })).toHaveAttribute(
		'aria-current',
		'page'
	);
});

export const Ranges = meta.story({
	name: 'Page ranges',
	...demo(PaginationRanges, PaginationRangesSource)
});

export const Buttons = meta.story({ ...demo(PaginationControls, PaginationControlsSource) });

Buttons.test('interaction', async ({ args, canvasElement }) => {
	const bar = within(within(canvasElement).getByRole('navigation', { name: 'Skip pages' }));
	await userEvent.click(bar.getByRole('button', { name: 'Skip forward 10 pages' }));
	await expect(args.onpagechange).toHaveBeenCalledWith(30);
});

export const States = meta.story({ ...demo(PaginationStates, PaginationStatesSource) });
