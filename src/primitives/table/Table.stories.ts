import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { deviceActions } from '#lib/testing/story/devices';
import { Table } from '#lib/primitives/table';
import preview from '../../../.storybook/preview';
import TableUsage from '#lib/primitives/table/stories/TableUsage.svelte';
import TableUsageSource from '#lib/primitives/table/stories/TableUsage.svelte?raw';
import TableSortable from '#lib/primitives/table/stories/TableSortable.svelte';
import TableSortableSource from '#lib/primitives/table/stories/TableSortable.svelte?raw';
import TableSelectedRows from '#lib/primitives/table/stories/TableSelectedRows.svelte';
import TableSelectedRowsSource from '#lib/primitives/table/stories/TableSelectedRows.svelte?raw';
import TableShowcase from '#lib/primitives/table/stories/TableShowcase.svelte';
import TableShowcaseSource from '#lib/primitives/table/stories/TableShowcase.svelte?raw';

const bodyRows = (canvas: ReturnType<typeof within>): HTMLElement[] =>
	within(canvas.getAllByRole('rowgroup')[1]).getAllByRole('row');

const sortAndCheck = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const name = canvas.getByRole('columnheader', { name: /Name/ });
	const hours = canvas.getByRole('columnheader', { name: /Hours/ });
	await expect(name).toHaveAttribute('aria-sort', 'ascending');
	await expect(bodyRows(canvas)[0]).toHaveTextContent('Ada Lovelace');

	await userEvent.click(within(name).getByRole('button'));
	await expect(name).toHaveAttribute('aria-sort', 'descending');
	await expect(bodyRows(canvas)[0]).toHaveTextContent('Margaret Hamilton');

	await userEvent.click(within(hours).getByRole('button'));
	await expect(hours).toHaveAttribute('aria-sort', 'ascending');
	await expect(name).toHaveAttribute('aria-sort', 'none');
	await expect(bodyRows(canvas)[0]).toHaveTextContent('Barbara Liskov');
};

const selectAndCheck = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
	const canvas = within(canvasElement);
	const all = canvas.getByRole('checkbox', { name: 'Select all' });
	await expect(all).toHaveAttribute('aria-checked', 'mixed');
	await expect(canvas.getByRole('row', { name: /Grace Hopper/ })).toHaveAttribute(
		'aria-selected',
		'true'
	);

	await userEvent.click(all);
	await expect(all).toBeChecked();
	await waitFor(() =>
		expect(bodyRows(canvas).every((row) => row.ariaSelected === 'true')).toBe(true)
	);

	await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Ada Lovelace' }));
	await expect(all).toHaveAttribute('aria-checked', 'mixed');
	await expect(canvas.getByRole('row', { name: /Ada Lovelace/ })).not.toHaveAttribute(
		'aria-selected'
	);

	await userEvent.click(all);
	await userEvent.click(all);
	await expect(all).not.toBeChecked();
	await waitFor(() =>
		expect(bodyRows(canvas).some((row) => row.ariaSelected === 'true')).toBe(false)
	);
};

const completeCheck = async (context: { canvasElement: HTMLElement }) => {
	const canvas = within(context.canvasElement);
	await expect(canvas.getByRole('rowheader', { name: /Total/ })).toHaveTextContent(
		'(1 of 8 selected)'
	);
	await sortAndCheck(context);
	await selectAndCheck(context);
	await expect(canvas.getByRole('rowheader', { name: /Total/ })).toHaveTextContent(
		'(0 of 8 selected)'
	);
};

const meta = preview.meta({
	title: 'Primitives/Table',
	subcomponents: {
		'Table.Caption': Table.Caption,
		'Table.Header': Table.Header,
		'Table.Body': Table.Body,
		'Table.Footer': Table.Footer,
		'Table.Row': Table.Row,
		'Table.Head': Table.Head,
		'Table.Cell': Table.Cell
	},
	component: Table.Root
});

export const Showcase = meta.story({ ...demo(TableShowcase, TableShowcaseSource) });

export const Usage = meta.story({
	...demo(TableUsage, TableUsageSource, {
		docs: { canvas: { additionalActions: deviceActions('30rem') } }
	})
});

export const Sortable = meta.story({ ...demo(TableSortable, TableSortableSource) });

Sortable.test('interaction', sortAndCheck);

export const SelectedRows = meta.story({
	name: 'Selected rows',
	...demo(TableSelectedRows, TableSelectedRowsSource)
});

SelectedRows.test('interaction', selectAndCheck);

export const ShowcaseTest = meta.story({
	...demo(TableShowcase, TableShowcaseSource),
	tags: ['!dev', '!autodocs']
});

ShowcaseTest.test('interaction', completeCheck);
