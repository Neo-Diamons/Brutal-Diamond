import TableRoot from './TableRoot.svelte';
import TableBody from './TableBody.svelte';
import TableCaption from './TableCaption.svelte';
import TableCell from './TableCell.svelte';
import TableFooter from './TableFooter.svelte';
import TableHead from './TableHead.svelte';
import TableHeader from './TableHeader.svelte';
import TableRow from './TableRow.svelte';

/**
 * Parts of a table: `Table.Root`, `Table.Caption`, `Table.Header`, `Table.Body`, `Table.Footer`,
 * `Table.Row`, `Table.Head` and `Table.Cell`.
 */
export const Table = {
	Root: TableRoot,
	Caption: TableCaption,
	Header: TableHeader,
	Body: TableBody,
	Footer: TableFooter,
	Row: TableRow,
	Head: TableHead,
	Cell: TableCell
};

export type { TableRootProps } from './TableRoot.svelte';
export type { TableCaptionProps } from './TableCaption.svelte';
export type { TableHeaderProps } from './TableHeader.svelte';
export type { TableBodyProps } from './TableBody.svelte';
export type { TableFooterProps } from './TableFooter.svelte';
export type { TableRowProps } from './TableRow.svelte';
export type { TableHeadProps, TableSort } from './TableHead.svelte';
export type { TableCellProps, TableAlign } from './TableCell.svelte';
