<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import ArchiveIcon from 'phosphor-svelte/lib/ArchiveIcon';
	import ArrowClockwiseIcon from 'phosphor-svelte/lib/ArrowClockwiseIcon';
	import ArrowCounterClockwiseIcon from 'phosphor-svelte/lib/ArrowCounterClockwiseIcon';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import DotsThreeIcon from 'phosphor-svelte/lib/DotsThreeIcon';
	import ExportIcon from 'phosphor-svelte/lib/ExportIcon';
	import EyeIcon from 'phosphor-svelte/lib/EyeIcon';
	import FilePdfIcon from 'phosphor-svelte/lib/FilePdfIcon';
	import FilePlusIcon from 'phosphor-svelte/lib/FilePlusIcon';
	import ImageIcon from 'phosphor-svelte/lib/ImageIcon';
	import PrinterIcon from 'phosphor-svelte/lib/PrinterIcon';
	import ShareNetworkIcon from 'phosphor-svelte/lib/ShareNetworkIcon';
	import CaretDownIcon from 'phosphor-svelte/lib/CaretDownIcon';
	import CreditCardIcon from 'phosphor-svelte/lib/CreditCardIcon';
	import SignOutIcon from 'phosphor-svelte/lib/SignOutIcon';
	import UserIcon from 'phosphor-svelte/lib/UserIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';

	import { Avatar } from '#lib/primitives/avatar';
	import { Menu } from './index';

	let showGrid = $state(true);
	let showRulers = $state(false);
	let sort = $state('name');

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
		<div class="frame">
			<Menu.Root {...args}>
				<Menu.Trigger>
					<GearIcon weight="bold" aria-hidden="true" />
					Actions
				</Menu.Trigger>
				<Menu.Content label="Actions">
					<Menu.Item>
						<PencilSimpleIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Edit
					</Menu.Item>
					<Menu.Item>
						<CopyIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Duplicate
					</Menu.Item>
					<Menu.Item disabled>
						<ArchiveIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Archive
					</Menu.Item>
					<Menu.Item variant="destructive">
						<TrashIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Delete
					</Menu.Item>
				</Menu.Content>
			</Menu.Root>
		</div>
	{/snippet}
</Story>

<Story name="Groups">
	{#snippet template(args)}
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
	{/snippet}
</Story>

<Story name="Labels and shortcuts">
	{#snippet template(args)}
		<div class="frame">
			<Menu.Root {...args}>
				<Menu.Trigger>
					<PencilSimpleIcon weight="bold" aria-hidden="true" />
					Edit
				</Menu.Trigger>
				<Menu.Content label="Edit">
					<Menu.Label>ada@example.com</Menu.Label>
					<Menu.Item shortcut="⌘Z" aria-keyshortcuts="Meta+Z">
						<ArrowCounterClockwiseIcon
							weight="bold"
							aria-hidden="true"
							style="flex-shrink: 0"
						/>Undo
					</Menu.Item>
					<Menu.Item shortcut="⇧⌘Z" aria-keyshortcuts="Shift+Meta+Z">
						<ArrowClockwiseIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Redo
					</Menu.Item>
					<Menu.Item variant="destructive" shortcut="⌫">
						<TrashIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Delete
					</Menu.Item>
				</Menu.Content>
			</Menu.Root>
		</div>
	{/snippet}
</Story>

<Story
	name="Toggle items"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'View' }));
		await waitFor(() =>
			expect(canvas.getByRole('menuitemcheckbox', { name: 'Grid' })).toBeVisible()
		);
	}}
>
	{#snippet template(args)}
		<div class="frame">
			<Menu.Root {...args}>
				<Menu.Trigger>
					<EyeIcon weight="bold" aria-hidden="true" />
					View
				</Menu.Trigger>
				<Menu.Content label="View">
					<Menu.CheckboxItem bind:checked={showGrid}>Grid</Menu.CheckboxItem>
					<Menu.CheckboxItem bind:checked={showRulers}>Rulers</Menu.CheckboxItem>
					<Menu.RadioGroup label="Sort by" bind:value={sort}>
						<Menu.RadioItem value="name">Name</Menu.RadioItem>
						<Menu.RadioItem value="date">Date</Menu.RadioItem>
					</Menu.RadioGroup>
				</Menu.Content>
			</Menu.Root>
		</div>
	{/snippet}
</Story>

<Story
	name="Sub-menus"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'File' }));
		await userEvent.hover(await canvas.findByRole('menuitem', { name: 'Export' }));
		await waitFor(() => expect(canvas.getByRole('menu', { name: 'Export' })).toBeVisible());
	}}
>
	{#snippet template(args)}
		<div class="frame">
			<Menu.Root {...args}>
				<Menu.Trigger>
					<FilePlusIcon weight="bold" aria-hidden="true" />
					File
				</Menu.Trigger>
				<Menu.Content label="File">
					<Menu.Item>
						<FilePlusIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />New
					</Menu.Item>
					<Menu.Sub>
						<Menu.SubTrigger>
							<ExportIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Export
						</Menu.SubTrigger>
						<Menu.SubContent label="Export">
							<Menu.Item>
								<FilePdfIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />PDF
							</Menu.Item>
							<Menu.Sub>
								<Menu.SubTrigger>
									<ImageIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Image
								</Menu.SubTrigger>
								<Menu.SubContent label="Image">
									<Menu.Item>PNG</Menu.Item>
									<Menu.Item>JPEG</Menu.Item>
								</Menu.SubContent>
							</Menu.Sub>
						</Menu.SubContent>
					</Menu.Sub>
					<Menu.Item>
						<PrinterIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Print
					</Menu.Item>
				</Menu.Content>
			</Menu.Root>
		</div>
	{/snippet}
</Story>

<Story name="Aligned to the end" args={{ placement: 'bottom-end' }}>
	{#snippet template(args)}
		<div class="frame narrow">
			<Menu.Root {...args}>
				<Menu.Trigger>
					<DotsThreeIcon weight="bold" aria-hidden="true" />
					More
				</Menu.Trigger>
				<Menu.Content label="More">
					<Menu.Item>
						<ShareNetworkIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />Share
					</Menu.Item>
					<Menu.Item>Export as a long label</Menu.Item>
				</Menu.Content>
			</Menu.Root>
		</div>
	{/snippet}
</Story>

<Story name="Wide trigger">
	{#snippet template(args)}
		<div class="frame wide">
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

<Story
	name="Custom trigger"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: /Ada Lovelace/ }));
		await waitFor(() => expect(canvas.getByRole('menu')).toBeVisible());
	}}
>
	{#snippet template(args)}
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
	{/snippet}
</Story>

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
