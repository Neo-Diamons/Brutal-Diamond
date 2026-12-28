<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type {
		SelectContentProps,
		SelectItemData
	} from '#lib/primitives/form/select/SelectContent.svelte';
	import type { ComboboxMessages } from '#lib/utils/i18n/messages.svelte';

	/**
	 * Props of `Combobox.Content`, the framed panel that holds the items the typed text leaves.
	 * `class` goes on the panel; any other `<ul>` attribute goes on the list.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Combobox } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Combobox.Root label="Status">
	 * 	<Combobox.Input placeholder="Type a status" />
	 * 	<Combobox.Content messages={{ empty: 'No status found' }}>
	 * 		<Combobox.Item value="all">All</Combobox.Item>
	 * 		<Combobox.Item value="done">Done</Combobox.Item>
	 * 	</Combobox.Content>
	 * </Combobox.Root>
	 * ```
	 */
	export type ComboboxContentProps<Data extends SelectItemData = SelectItemData> =
		SelectContentProps<Data> & {
			/** Texts of the component, to translate or reword. */
			messages?: Partial<ComboboxMessages>;
			/** The `Combobox.Item`s to offer. Ignored with `items`. */
			children?: Snippet;
		};
</script>

<script lang="ts" generics="Data extends SelectItemData">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	import { isDev } from '#lib/utils/dev';
	import SelectPanel from '#lib/primitives/form/select/SelectPanel.svelte';
	import { getSelect } from '#lib/primitives/form/select/context';

	let { messages, children, ...rest }: ComboboxContentProps<Data> = $props();

	const text = $derived(
		resolveMessages<ComboboxMessages>('combobox', { empty: 'No results' }, messages)
	);

	const select = getSelect('Combobox.Content', 'Combobox.Root');

	$effect(() => {
		if (isDev() && children && rest.items) {
			console.warn(
				'Combobox.Content: give `items` or `Combobox.Item`s, not both; the children are ignored.'
			);
		}
	});
</script>

<SelectPanel {...rest}>
	{@render children?.()}
	{#snippet footer()}
		<p class="empty" role="status" data-empty={select.hasMatch || undefined}>
			{#if !select.hasMatch}{text.empty}{/if}
		</p>
	{/snippet}
</SelectPanel>

<style>
	@layer bd.components {
		.empty {
			margin: 0;
			padding: var(--padding-control);
			font: var(--font-field);
			color: var(--color-muted);
		}

		.empty[data-empty] {
			padding: 0;
		}
	}
</style>
