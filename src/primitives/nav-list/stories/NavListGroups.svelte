<script lang="ts">
	import { NavList } from '#lib/primitives/nav-list';
</script>

<div style="width: 20rem; max-width: 100%">
	<NavList.Root label="Grouped settings">
		<NavList.Group title="Account">
			<NavList.Item href="#profile">Profile</NavList.Item>
			<NavList.Item href="#security">Security</NavList.Item>
		</NavList.Group>
		<NavList.Group title="Storage" footer="Downloads are kept for 30 days.">
			<NavList.Item href="#downloads">Downloads</NavList.Item>
		</NavList.Group>
		<NavList.Group>
			<NavList.Item href="#help">Help</NavList.Item>
		</NavList.Group>
	</NavList.Root>
</div>
