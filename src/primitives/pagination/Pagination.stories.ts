import { expect, fn, userEvent, within } from 'storybook/test';
import Pagination from '#lib/primitives/pagination/Pagination.svelte';
import preview from '../../../.storybook/preview';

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

export const Default = meta.story();

Default.test('interaction', async ({ args, canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Page 3' }));
	await expect(args.onpagechange).toHaveBeenCalledWith(3);
	await expect(canvas.getByRole('button', { name: 'Page 3' })).toHaveAttribute(
		'aria-current',
		'page'
	);
});

export const ManyPages = meta.story({ name: 'Many pages', args: { page: 10, pageCount: 40 } });

export const MoreSiblings = meta.story({
	name: 'More siblings',
	args: { page: 15, pageCount: 40, siblingCount: 2 }
});

export const BoundaryPages = meta.story({
	name: 'Boundary pages',
	args: { page: 20, pageCount: 40, boundaryCount: 2 }
});

export const WithFirstAndLast = meta.story({
	name: 'With first and last',
	args: { page: 20, pageCount: 40, showFirstLast: true }
});

export const SkipPages = meta.story({
	name: 'Skip pages',
	args: { page: 20, pageCount: 100, skip: 10, showFirstLast: true }
});

SkipPages.test('interaction', async ({ args, canvasElement }) => {
	await userEvent.click(
		within(canvasElement).getByRole('button', { name: 'Skip forward 10 pages' })
	);
	await expect(args.onpagechange).toHaveBeenCalledWith(30);
});

export const CurrentPageOnly = meta.story({
	name: 'Current page only',
	args: { page: 20, pageCount: 40, siblingCount: 0, boundaryCount: 0 }
});

export const WithoutPreviousAndNext = meta.story({
	name: 'Without previous and next',
	args: { showPrevNext: false }
});

export const WithEllipsis = meta.story({
	name: 'With ellipsis',
	args: { page: 20, pageCount: 40, boundaryCount: 1, showEllipsis: true }
});

export const LastPage = meta.story({ name: 'Last page', args: { page: 10, pageCount: 10 } });

export const Disabled = meta.story({ args: { disabled: true } });
