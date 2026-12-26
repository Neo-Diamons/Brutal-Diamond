<script lang="ts">
	import type { Snippet } from 'svelte';

	import type { ButtonVariant } from '#lib/primitives/button/Button.svelte';
	import { Drawer, type DrawerOrientation } from '#lib/primitives/drawer/index';

	let {
		label,
		body,
		open = false,
		orientation = 'right',
		disabled = false,
		style,
		variant,
		chevron = true,
		rotateIcon = false
	}: {
		label: string | Snippet;
		body?: Snippet;
		open?: boolean;
		orientation?: DrawerOrientation;
		disabled?: boolean;
		style?: string;
		variant?: ButtonVariant;
		chevron?: boolean;
		rotateIcon?: boolean;
	} = $props();
</script>

<Drawer.Root {style} {open} {orientation} {disabled}>
	<Drawer.Trigger {variant} {chevron} {rotateIcon}>
		{#if typeof label === 'string'}{label}{:else}{@render label()}{/if}
	</Drawer.Trigger>
	<Drawer.Content>{@render body?.()}</Drawer.Content>
</Drawer.Root>
