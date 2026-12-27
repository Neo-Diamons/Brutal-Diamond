<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	import CreditCardIcon from 'phosphor-svelte/lib/CreditCardIcon';
	import SignOutIcon from 'phosphor-svelte/lib/SignOutIcon';
	import UserIcon from 'phosphor-svelte/lib/UserIcon';

	let args = $props();
</script>

<div class="frame">
	<Menu.Root {...args}>
		<Menu.Trigger variant="primary">Account</Menu.Trigger>
		<Menu.Content label="Account">
			<Menu.Group label="Signed in">
				<Menu.Item>
					<UserIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Profile
				</Menu.Item>
				<Menu.Item>
					<CreditCardIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Billing
				</Menu.Item>
			</Menu.Group>
			<Menu.Group label="Session">
				<Menu.Item variant="destructive">
					<SignOutIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Sign out
				</Menu.Item>
			</Menu.Group>
		</Menu.Content>
	</Menu.Root>
</div>

<style>
	.frame {
		width: 12rem;
	}

	.frame > :global(button) {
		width: 100%;
	}
</style>
