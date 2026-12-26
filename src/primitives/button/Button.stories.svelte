<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { expect, fn, userEvent, within } from 'storybook/test';

	import ListIcon from 'phosphor-svelte/lib/ListIcon';

	import Button from './Button.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Button',
		component: Button,
		argTypes: {
			variant: {
				control: 'select',
				options: ['primary', 'secondary', 'outline', 'destructive', 'ghost', 'link']
			},
			size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
			block: { control: 'boolean' },
			children: { control: false }
		},
		args: { children: clickMe, onclick: fn() }
	});
</script>

{#snippet clickMe()}<span>Click me</span>{/snippet}

<Story
	name="Primary"
	play={async ({ args, canvasElement }) => {
		await userEvent.click(within(canvasElement).getByRole('button', { name: 'Click me' }));
		await expect(args.onclick).toHaveBeenCalledOnce();
	}}
/>

<Story name="Secondary" args={{ variant: 'secondary' }} />

<Story name="Outline" args={{ variant: 'outline' }} />

<Story name="Destructive" args={{ variant: 'destructive' }} />

<Story name="Ghost" args={{ variant: 'ghost' }} />

<Story name="Link" args={{ variant: 'link' }} />

<Story name="Sizes">
	{#snippet template()}
		<div style="display: flex; align-items: center; gap: var(--gap-md)">
			<Button size="sm">Small</Button>
			<Button size="md">Medium</Button>
			<Button size="lg">Large</Button>
		</div>
	{/snippet}
</Story>

<Story name="Block">
	{#snippet template()}
		<div style="width: 20rem">
			<Button block>Full width</Button>
		</div>
	{/snippet}
</Story>

{#snippet menuIcon()}<ListIcon size={24} weight="bold" aria-hidden="true" />{/snippet}
<Story
	name="Icon"
	args={{ icon: true, children: menuIcon, 'aria-label': 'Menu' }}
	play={async ({ args, canvasElement }) => {
		await userEvent.click(within(canvasElement).getByRole('button', { name: 'Menu' }));
		await expect(args.onclick).toHaveBeenCalledOnce();
	}}
/>

{#snippet labelWithIcon()}<ListIcon weight="bold" aria-hidden="true" />Menu{/snippet}
<Story name="With icon" args={{ children: labelWithIcon }} />

<Story name="Disabled" args={{ disabled: true }} />

<Story name="As link" args={{ href: '#' }} />

<Story name="Pressed" args={{ 'aria-pressed': true }} />

<Story name="Current page" args={{ href: '#', 'aria-current': 'page' }} />
