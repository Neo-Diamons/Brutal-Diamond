<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn, userEvent, within } from 'storybook/test';

	import Pagination from './Pagination.svelte';

	const { Story } = defineMeta({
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
</script>

<Story
	name="Default"
	play={async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'Page 3' }));
		await expect(args.onpagechange).toHaveBeenCalledWith(3);
		await expect(canvas.getByRole('button', { name: 'Page 3' })).toHaveAttribute(
			'aria-current',
			'page'
		);
	}}
/>

<Story name="Many pages" args={{ page: 10, pageCount: 40 }} />

<Story name="More siblings" args={{ page: 15, pageCount: 40, siblingCount: 2 }} />

<Story name="Boundary pages" args={{ page: 20, pageCount: 40, boundaryCount: 2 }} />

<Story name="With first and last" args={{ page: 20, pageCount: 40, showFirstLast: true }} />

<Story
	name="Skip pages"
	args={{ page: 20, pageCount: 100, skip: 10, showFirstLast: true }}
	play={async ({ args, canvasElement }) => {
		await userEvent.click(
			within(canvasElement).getByRole('button', { name: 'Skip forward 10 pages' })
		);
		await expect(args.onpagechange).toHaveBeenCalledWith(30);
	}}
/>

<Story
	name="Current page only"
	args={{ page: 20, pageCount: 40, siblingCount: 0, boundaryCount: 0 }}
/>

<Story name="Without previous and next" args={{ showPrevNext: false }} />

<Story
	name="With ellipsis"
	args={{ page: 20, pageCount: 40, boundaryCount: 1, showEllipsis: true }}
/>

<Story name="Last page" args={{ page: 10, pageCount: 10 }} />

<Story name="Disabled" args={{ disabled: true }} />
