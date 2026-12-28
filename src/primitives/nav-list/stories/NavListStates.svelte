<script lang="ts">
	import { NavList } from '#lib/primitives/nav-list';
</script>

<div style="width: 20rem; max-width: 100%">
	<NavList.Root label="Row states">
		<NavList.Group>
			<NavList.Item href="#general" description="The page on screen" active>General</NavList.Item>
			<NavList.Item href="#display">Display</NavList.Item>
			<NavList.Item value="Unavailable" disabled>Disabled button</NavList.Item>
			<NavList.Item href="#billing" description="Ask an administrator" disabled>
				Disabled link
			</NavList.Item>
			<NavList.Item destructive onclick={() => {}}>Delete account</NavList.Item>
		</NavList.Group>
	</NavList.Root>
</div>
