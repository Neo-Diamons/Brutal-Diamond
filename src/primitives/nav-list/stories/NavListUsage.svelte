<script lang="ts">
	import { NavList } from '#lib/primitives/nav-list';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof NavList.Root> = $props();

	let notify = $state(true);
</script>

<div style="width: 20rem; max-width: 100%">
	<NavList.Root label="Settings" {...args}>
		<NavList.Group>
			<NavList.Item href="#profile">Profile</NavList.Item>
			<NavList.Item value={notify ? 'On' : 'Off'} onclick={() => (notify = !notify)}>
				Notifications
			</NavList.Item>
		</NavList.Group>
	</NavList.Root>
</div>
