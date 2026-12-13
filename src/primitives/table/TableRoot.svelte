<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLTableAttributes } from 'svelte/elements';

	/**
	 * Props of `Table.Root`, a bordered data table that scrolls horizontally when it overflows. Also
	 * accepts any `<table>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Table } from 'brutal-diamond';
	 *
	 * 	let sort = $state<'ascending' | 'descending'>('ascending');
	 * <\/script>
	 *
	 * <Table.Root>
	 * 	<Table.Caption>Team members</Table.Caption>
	 * 	<Table.Header>
	 * 		<Table.Row>
	 * 			<Table.Head
	 * 				sort={sort}
	 * 				onsort={() => (sort = sort === 'ascending' ? 'descending' : 'ascending')}
	 * 			>
	 * 				Name
	 * 			</Table.Head>
	 * 			<Table.Head align="end">Role</Table.Head>
	 * 		</Table.Row>
	 * 	</Table.Header>
	 * 	<Table.Body>
	 * 		<Table.Row selected>
	 * 			<Table.Cell>Ada</Table.Cell>
	 * 			<Table.Cell align="end">Engineer</Table.Cell>
	 * 		</Table.Row>
	 * 	</Table.Body>
	 * </Table.Root>
	 * ```
	 */
	export type TableRootProps = HTMLTableAttributes & {
		/** Accessible name of the scrollable region wrapping the table, which also makes it focusable. Defaults to none. */
		regionLabel?: string;
		/** Table parts (`TableCaption`, `TableHeader`, `TableBody`, `TableFooter`). */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { regionLabel, class: className, children, ...rest }: TableRootProps = $props();

	let scroll = $state<HTMLDivElement>();
	let table = $state<HTMLTableElement>();
	let overflowing = $state(false);

	$effect(() => {
		if (!scroll || !table) return;

		const element = scroll;
		const measure = () => (overflowing = element.scrollWidth > element.clientWidth);
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		observer.observe(table);
		measure();

		return () => observer.disconnect();
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	bind:this={scroll}
	class="scroll"
	role={regionLabel ? 'region' : undefined}
	aria-label={regionLabel}
	tabindex={regionLabel || overflowing ? 0 : undefined}
	data-focus-surface
>
	<table bind:this={table} class={['table', className]} {...rest}>
		{@render children?.()}
	</table>
</div>

<style>
	@layer bd.components {
		.scroll {
			overflow-x: auto;
			width: 100%;

			background: var(--table-bg);
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);
			color: var(--color-ink);

			border: var(--table-border);
			border-radius: var(--radius-sharp);
			box-shadow: var(--table-shadow);
		}
		.scroll:focus-visible {
			outline: var(--border-width-sm) solid transparent;
			box-shadow: var(--shadow-focus);
		}
		.table {
			width: 100%;
			border-collapse: collapse;
			font: var(--font-body);
		}
	}
</style>
