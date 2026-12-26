<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLTableAttributes } from 'svelte/elements';

	/**
	 * Props of `Table.Root`, a bordered data table that scrolls horizontally when it overflows and
	 * tightens its cell padding (`--table-cell-padding-compact`) when it is narrower than
	 * `--table-breakpoint` (`30rem`). Also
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
	export type TableRootProps = Omit<HTMLTableAttributes, 'children'> & {
		/** Accessible name of the scrollable region wrapping the table, which also makes it focusable. Defaults to none. */
		regionLabel?: string;
		/** Whether the component is narrower than `--table-breakpoint`. Bindable; the value you pass is the start before the browser measures, which the server cannot. Defaults to `false`. */
		narrow?: boolean;
		/** Table parts (`TableCaption`, `TableHeader`, `TableBody`, `TableFooter`). Receives whether the component is narrow. */
		children?: Snippet<[{ narrow: boolean }]>;
	};
</script>

<script lang="ts">
	import { trackNarrow } from '#lib/utils/narrow/narrow';
	import { provideNarrow } from '#lib/utils/narrow/narrow-context';

	let {
		regionLabel,
		narrow = $bindable(false),
		class: className,
		children,
		...rest
	}: TableRootProps = $props();

	let scroll = $state<HTMLDivElement>();
	let table = $state<HTMLTableElement>();
	let overflowing = $state(false);
	provideNarrow(() => narrow);
	const measure = trackNarrow('--table-breakpoint', (value) => (narrow = value));

	$effect(() => {
		const element = scroll as HTMLDivElement;
		const measure = () => (overflowing = element.scrollWidth > element.clientWidth);
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		observer.observe(table as HTMLTableElement);
		measure();

		return () => observer.disconnect();
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	bind:this={scroll}
	data-part="table"
	class="scroll"
	data-narrow={narrow ? '' : undefined}
	{@attach measure}
	role={regionLabel ? 'region' : undefined}
	aria-label={regionLabel}
	tabindex={regionLabel || overflowing ? 0 : undefined}
	data-focus-surface
>
	<table bind:this={table} class={['table', className]} {...rest}>
		{@render children?.({ narrow })}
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
			border-radius: var(--table-radius, var(--radius));
			box-shadow: var(--table-shadow);
		}
		.scroll:focus-visible {
			outline: var(--outline-hidden);
			box-shadow: var(--shadow-focus);
		}
		.table {
			width: 100%;
			border-collapse: collapse;
			font: var(--font-body);
		}
		.scroll[data-narrow] > .table {
			--table-cell-padding: var(--table-cell-padding-compact);
		}
	}
</style>
