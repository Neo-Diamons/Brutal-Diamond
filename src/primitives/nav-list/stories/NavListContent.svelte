<script lang="ts">
	import { NavList } from '#lib/primitives/nav-list';

	import GlobeIcon from 'phosphor-svelte/lib/GlobeIcon';
	import WifiHighIcon from 'phosphor-svelte/lib/WifiHighIcon';
</script>

<div style="width: 20rem; max-width: 100%">
	<NavList.Root label="Row content">
		<NavList.Group>
			<NavList.Item href="#network" value="Home">
				{#snippet icon()}<WifiHighIcon weight="bold" />{/snippet}
				Network
			</NavList.Item>
			<NavList.Item href="#language" description="Used for menus and dates" value="English">
				{#snippet icon()}<GlobeIcon weight="bold" />{/snippet}
				Language
			</NavList.Item>
			<NavList.Item href="#email" value="ada.lovelace@analytical-engine.example.com">
				An account address too long for one line
			</NavList.Item>
			<NavList.Item chevron onclick={() => {}}>A button that opens a screen</NavList.Item>
		</NavList.Group>
	</NavList.Root>
</div>
