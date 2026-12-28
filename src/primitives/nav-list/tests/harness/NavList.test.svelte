<script lang="ts">
	import { NavList } from '#lib/primitives/nav-list';
	import type { NavListItemProps } from '#lib/primitives/nav-list';

	let props: NavListItemProps = $props();
</script>

<NavList.Root label="Settings">
	<NavList.Group title="Account" footer="Kept on this device.">
		<NavList.Item {...props}>Profile</NavList.Item>
	</NavList.Group>
</NavList.Root>
