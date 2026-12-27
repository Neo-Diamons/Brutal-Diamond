<script lang="ts">
	import { Menu } from '#lib/primitives/menu/index';

	import { Avatar } from '#lib/primitives/avatar';

	import CaretDownIcon from 'phosphor-svelte/lib/CaretDownIcon';
	import CreditCardIcon from 'phosphor-svelte/lib/CreditCardIcon';
	import SignOutIcon from 'phosphor-svelte/lib/SignOutIcon';
	import UserIcon from 'phosphor-svelte/lib/UserIcon';

	let args = $props();
</script>

<div>
	<Menu.Root {...args} placement="right-end">
		<Menu.Trigger>
			{#snippet trigger(props)}
				<button type="button" class="account" {...props}>
					<Avatar name="Ada Lovelace" alt="" size="sm" />
					<span class="identity">
						<span class="name">Ada Lovelace</span>
						<span class="role">Admin</span>
					</span>
					<CaretDownIcon weight="bold" aria-hidden="true" />
				</button>
			{/snippet}
		</Menu.Trigger>
		<Menu.Content label="Account">
			<Menu.Group label="Signed in as ada@example.com">
				<Menu.Item>
					<UserIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
					Profile
				</Menu.Item>
				<Menu.Item>
					<CreditCardIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
					Billing
				</Menu.Item>
			</Menu.Group>
			<Menu.Group label="Session">
				<Menu.Item variant="destructive">
					<SignOutIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
					Sign out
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

	.frame.narrow {
		width: 8rem;
	}

	.frame.wide {
		width: 24rem;
	}

	.account {
		display: inline-flex;
		align-items: center;
		gap: var(--gap-sm);
		padding: var(--gap-xs) var(--gap-sm);
		font: var(--font-field);
		color: var(--color-ink);
		background-color: var(--bg-main);
		border: var(--border-thin);
		border-radius: var(--radius);
		box-shadow: var(--shadow-flat);
		cursor: pointer;
	}

	.account:focus-visible {
		outline: var(--border-thin);
		outline-offset: var(--gap-xs);
	}

	.identity {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	.name {
		font: var(--font-action);
	}

	.role {
		color: var(--color-muted);
	}
</style>
