<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import HouseIcon from 'phosphor-svelte/lib/HouseIcon';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';

	import { Navbar } from './index';

	const { Story } = defineMeta({
		title: 'Primitives/Layout/Navbar',
		component: Navbar.Root,
		parameters: { layout: 'fullscreen' },
		globals: { viewport: { value: 'phone', isRotated: false } },
		argTypes: { fixed: { control: 'boolean' } },
		args: { label: 'Main', fixed: false }
	});
</script>

<script lang="ts">
	let value = $state('home');
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const home = canvas.getByRole('link', { name: 'Home' });
		const search = canvas.getByRole('link', { name: 'Search' });
		await expect(home).toHaveAttribute('aria-current', 'page');
		await expect(search).not.toHaveAttribute('aria-current');
		await userEvent.click(search);
		await expect(search).toHaveAttribute('aria-current', 'page');
		await expect(home).not.toHaveAttribute('aria-current');
	}}
>
	{#snippet template(args)}
		<Navbar.Root {...args} bind:value>
			<Navbar.Item href="#home" value="home">
				{#snippet icon()}<HouseIcon />{/snippet}
				Home
			</Navbar.Item>
			<Navbar.Item href="#search" value="search">
				{#snippet icon()}<MagnifyingGlassIcon />{/snippet}
				Search
			</Navbar.Item>
			<Navbar.Item href="#inbox" value="inbox">
				{#snippet icon()}<ChatCircleIcon />{/snippet}
				Inbox
			</Navbar.Item>
			<Navbar.Item href="#settings" value="settings">
				{#snippet icon()}<GearIcon />{/snippet}
				Settings
			</Navbar.Item>
		</Navbar.Root>
	{/snippet}
</Story>

<Story name="Disabled item">
	{#snippet template(args)}
		<Navbar.Root {...args} bind:value>
			<Navbar.Item href="#home" value="home">
				{#snippet icon()}<HouseIcon />{/snippet}
				Home
			</Navbar.Item>
			<Navbar.Item href="#inbox" value="inbox" disabled>
				{#snippet icon()}<ChatCircleIcon />{/snippet}
				Inbox
			</Navbar.Item>
			<Navbar.Item href="#settings" value="settings">
				{#snippet icon()}<GearIcon />{/snippet}
				Settings
			</Navbar.Item>
		</Navbar.Root>
	{/snippet}
</Story>

<Story
	name="Icons only"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute(
			'aria-current',
			'page'
		);
		await expect(canvas.getByRole('link', { name: 'Search' })).toBeVisible();
	}}
>
	{#snippet template(args)}
		<Navbar.Root {...args} bind:value>
			<Navbar.Item href="#home" value="home" label="Home">
				{#snippet icon()}<HouseIcon />{/snippet}
			</Navbar.Item>
			<Navbar.Item href="#search" value="search" label="Search">
				{#snippet icon()}<MagnifyingGlassIcon />{/snippet}
			</Navbar.Item>
			<Navbar.Item href="#inbox" value="inbox" label="Inbox">
				{#snippet icon()}<ChatCircleIcon />{/snippet}
			</Navbar.Item>
			<Navbar.Item href="#settings" value="settings" label="Settings">
				{#snippet icon()}<GearIcon />{/snippet}
			</Navbar.Item>
		</Navbar.Root>
	{/snippet}
</Story>

<Story name="Labels only">
	{#snippet template(args)}
		<Navbar.Root {...args} bind:value>
			<Navbar.Item href="#home" value="home">Home</Navbar.Item>
			<Navbar.Item href="#search" value="search">Search</Navbar.Item>
			<Navbar.Item href="#settings" value="settings">Settings</Navbar.Item>
		</Navbar.Root>
	{/snippet}
</Story>
