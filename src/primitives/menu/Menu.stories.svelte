<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import CaretDownIcon from 'phosphor-svelte/lib/CaretDownIcon';
	import CreditCardIcon from 'phosphor-svelte/lib/CreditCardIcon';
	import SignOutIcon from 'phosphor-svelte/lib/SignOutIcon';
	import UserIcon from 'phosphor-svelte/lib/UserIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';

	import { Menu } from './index';

	const { Story } = defineMeta({
		title: 'Primitives/Menu',
		args: { placement: 'bottom-start' },
		argTypes: {
			placement: {
				control: 'select',
				options: [
					'bottom-start',
					'bottom-end',
					'top-start',
					'top-end',
					'right-start',
					'right-end',
					'left-start',
					'left-end'
				]
			}
		}
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
		await waitFor(() => expect(canvas.getByRole('menu')).toBeVisible());
	}}
>
	{#snippet template(args)}
		<div style="padding: 4rem; display: flex; justify-content: center">
			<div style="width: 12rem">
				<Menu.Root {...args}>
					<Menu.Trigger>Actions</Menu.Trigger>
					<Menu.Content label="Actions">
						<Menu.Item>Edit</Menu.Item>
						<Menu.Item>Duplicate</Menu.Item>
						<Menu.Item disabled>Archive</Menu.Item>
						<Menu.Item variant="destructive">Delete</Menu.Item>
					</Menu.Content>
				</Menu.Root>
			</div>
		</div>
	{/snippet}
</Story>

<Story name="Groups">
	{#snippet template(args)}
		<div style="padding: 4rem; display: flex; justify-content: center">
			<div style="width: 12rem">
				<Menu.Root {...args}>
					<Menu.Trigger variant="primary">Account</Menu.Trigger>
					<Menu.Content label="Account">
						<Menu.Group label="Signed in">
							<Menu.Item>Profile</Menu.Item>
							<Menu.Item>Billing</Menu.Item>
						</Menu.Group>
						<Menu.Group label="Session">
							<Menu.Item variant="destructive">Sign out</Menu.Item>
						</Menu.Group>
					</Menu.Content>
				</Menu.Root>
			</div>
		</div>
	{/snippet}
</Story>

<Story name="Aligned to the end" args={{ placement: 'bottom-end' }}>
	{#snippet template(args)}
		<div style="padding: 4rem; display: flex; justify-content: flex-end">
			<div style="width: 8rem">
				<Menu.Root {...args}>
					<Menu.Trigger>More</Menu.Trigger>
					<Menu.Content label="More">
						<Menu.Item>Share</Menu.Item>
						<Menu.Item>Export as a long label</Menu.Item>
					</Menu.Content>
				</Menu.Root>
			</div>
		</div>
	{/snippet}
</Story>

<Story name="Wide trigger">
	{#snippet template(args)}
		<div style="padding: 4rem">
			<Menu.Root {...args}>
				<Menu.Trigger>Actions</Menu.Trigger>
				<Menu.Content label="Actions">
					<Menu.Item>Edit</Menu.Item>
					<Menu.Item variant="destructive">Delete</Menu.Item>
				</Menu.Content>
			</Menu.Root>
		</div>
	{/snippet}
</Story>

<Story name="With icons">
	{#snippet template(args)}
		<div style="padding: 4rem; display: flex; justify-content: center">
			<div style="width: 12rem">
				<Menu.Root {...args}>
					<Menu.Trigger>
						<GearIcon weight="bold" aria-hidden="true" />
						Actions
					</Menu.Trigger>
					<Menu.Content label="Actions">
						<Menu.Item>
							<PencilSimpleIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
							Edit
						</Menu.Item>
						<Menu.Item variant="destructive">
							<TrashIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
							Delete
						</Menu.Item>
					</Menu.Content>
				</Menu.Root>
			</div>
		</div>
	{/snippet}
</Story>

<Story
	name="Custom trigger"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: /Ada Lovelace/ }));
		await waitFor(() => expect(canvas.getByRole('menu')).toBeVisible());
	}}
>
	{#snippet template(args)}
		<div style="padding: 4rem">
			<Menu.Root {...args} placement="right-end">
				<Menu.Trigger>
					{#snippet trigger(props)}
						<button type="button" class="account" {...props}>
							<span class="avatar" aria-hidden="true">AL</span>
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
	{/snippet}
</Story>

<style>
	.account {
		display: inline-flex;
		align-items: center;
		gap: var(--gap-sm);
		padding: var(--gap-xs) var(--gap-sm);
		font: var(--font-field);
		color: var(--color-ink);
		background-color: var(--bg-main);
		border: var(--border-thin);
		border-radius: var(--radius-sharp);
		box-shadow: var(--shadow-flat);
		cursor: pointer;
	}

	.account:focus-visible {
		outline: var(--border-thin);
		outline-offset: var(--gap-xs);
	}

	.avatar {
		display: grid;
		place-items: center;
		inline-size: 2rem;
		block-size: 2rem;
		font: var(--font-action);
		color: var(--color-on-accent);
		background-color: var(--bg-primary);
		border: var(--border-thin);
		border-radius: var(--radius-sharp);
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
