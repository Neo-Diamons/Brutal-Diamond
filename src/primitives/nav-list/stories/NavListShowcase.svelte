<script lang="ts">
	import { NavList } from '#lib/primitives/nav-list';

	import { Avatar } from '#lib/primitives/avatar';
	import { H3, P } from '#lib/primitives/typography';

	import BellIcon from 'phosphor-svelte/lib/BellIcon';
	import LockIcon from 'phosphor-svelte/lib/LockIcon';
	import MoonIcon from 'phosphor-svelte/lib/MoonIcon';
	import SignOutIcon from 'phosphor-svelte/lib/SignOutIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';

	let notify = $state(true);
	let dark = $state(false);
	let signedIn = $state(true);
	let drafts = $state(3);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-lg); width: min(22rem, 90vw)">
	<div style="display: flex; align-items: center; gap: var(--gap-md)">
		<Avatar name="Ada Lovelace" />
		<div>
			<H3>Ada Lovelace</H3>
			<P>{signedIn ? 'Signed in' : 'Signed out'}</P>
		</div>
	</div>

	<NavList.Root label="Account settings">
		<NavList.Group title="Preferences">
			<NavList.Item value={notify ? 'On' : 'Off'} onclick={() => (notify = !notify)}>
				{#snippet icon()}<BellIcon weight="bold" />{/snippet}
				Notifications
			</NavList.Item>
			<NavList.Item value={dark ? 'Dark' : 'Light'} onclick={() => (dark = !dark)}>
				{#snippet icon()}<MoonIcon weight="bold" />{/snippet}
				Appearance
			</NavList.Item>
			<NavList.Item href="#privacy" description="Permissions and data">
				{#snippet icon()}<LockIcon weight="bold" />{/snippet}
				Privacy
			</NavList.Item>
		</NavList.Group>
		<NavList.Group footer="Your drafts stay on this device.">
			<NavList.Item onclick={() => (signedIn = !signedIn)}>
				{#snippet icon()}<SignOutIcon weight="bold" />{/snippet}
				{signedIn ? 'Sign out' : 'Sign in'}
			</NavList.Item>
			<NavList.Item destructive value={String(drafts)} onclick={() => (drafts = drafts ? 0 : 3)}>
				{#snippet icon()}<TrashIcon weight="bold" />{/snippet}
				{drafts ? 'Delete drafts' : 'Restore drafts'}
			</NavList.Item>
		</NavList.Group>
	</NavList.Root>
</div>
