<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { SelectContentProps } from '#lib/primitives/form/select/SelectContent.svelte';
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
	export type ComboboxContentProps = SelectContentProps & {
		/** Texts of the component, to translate or reword. */
		messages?: Partial<ComboboxMessages>;
		/** The `Combobox.Item`s to offer. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	import SelectPanel from '#lib/primitives/form/select/SelectPanel.svelte';
	import { getSelect } from '#lib/primitives/form/select/context';

	let { messages, children, ...rest }: ComboboxContentProps = $props();

	const text = $derived(
		resolveMessages<ComboboxMessages>('combobox', { empty: 'No results' }, messages)
	);

	const select = getSelect('Combobox.Content', 'Combobox.Root');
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
