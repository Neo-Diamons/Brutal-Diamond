<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { SidebarToggleMessages } from '#lib/utils/i18n/messages.svelte';

	/**
	 * Props of `Sidebar.Toggle`, an icon button that collapses and expands the sidebar. Also accepts any `<button>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Rail, Shell, Sidebar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Sidebar.Root label="Navigation">Links</Sidebar.Root>
	 * 	<Shell.Main>
	 * 		<Sidebar.Toggle messages={{ label: 'Show or hide the menu' }} />
	 * 	</Shell.Main>
	 * </Shell.Root>
	 * ```
	 */
	export type SidebarToggleProps = Omit<
		HTMLButtonAttributes,
		'aria-label' | 'aria-expanded' | 'aria-controls'
	> & {
		/** Texts of the component, to translate or reword. */
		messages?: Partial<SidebarToggleMessages>;
		/** Icon of the button. Defaults to a sidebar icon that is solid while the sidebar is open and outlined once it is collapsed. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	import { Button } from '#lib/primitives/button';
	import { getLayout } from '#lib/primitives/layout/context';

	let { messages, class: className, children, onclick, ...rest }: SidebarToggleProps = $props();

	const text = $derived(
		resolveMessages<SidebarToggleMessages>(
			'sidebarToggle',
			{ label: 'Toggle navigation' },
			messages
		)
	);

	const layout = getLayout('Sidebar.Toggle');
	const expanded = $derived(layout.navOpen);

	function toggle(event: Parameters<NonNullable<SidebarToggleProps['onclick']>>[0]): void {
		onclick?.(event);
		if (event.defaultPrevented) return;

		layout.navOpen = !layout.navOpen;
	}
</script>

{#snippet icon()}
	<svg
		viewBox="0 0 256 256"
		width="1em"
		height="1em"
		aria-hidden="true"
		fill="currentColor"
		data-icon={expanded ? 'expanded' : 'collapsed'}
	>
		{#if expanded}
			<path
				d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H88V56H216V200Z"
			/>
		{:else}
			<path
				d="M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36ZM44,60H76V196H44ZM212,196H100V60H212Z"
			/>
		{/if}
	</svg>
{/snippet}

<Button
	{...rest}
	icon
	variant="outline"
	data-part="layout-button"
	class={['bd-layout-icon', className]}
	aria-label={text.label}
	aria-expanded={expanded}
	aria-controls={layout.controlsId}
	onclick={toggle}
>
	{@render (children ?? icon)()}
</Button>

<style>
	@layer bd.components {
		svg[data-icon]:dir(rtl) {
			transform: scaleX(-1);
		}
	}
</style>
