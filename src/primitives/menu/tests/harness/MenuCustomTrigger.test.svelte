<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	let { disabled = false }: { disabled?: boolean } = $props();
</script>

<Menu.Root>
	<Menu.Trigger>
		{#snippet trigger(props)}
			<button type="button" aria-label="Account" aria-disabled={disabled || undefined} {...props}>
				Avatar
			</button>
		{/snippet}
	</Menu.Trigger>
	<Menu.Content label="Account">
		<Menu.Item>Profile</Menu.Item>
		<Menu.Item>Sign out</Menu.Item>
	</Menu.Content>
</Menu.Root>
