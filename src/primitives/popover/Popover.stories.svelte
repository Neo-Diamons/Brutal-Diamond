<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import Button from '#lib/primitives/button/Button.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import Popover from './Popover.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Popover',
		component: Popover,
		args: { placement: 'bottom' },
		argTypes: {
			placement: {
				control: 'select',
				options: [
					'top',
					'bottom',
					'left',
					'right',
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

<script lang="ts">
	let open = $state(false);
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
		await waitFor(() => expect(canvas.getByRole('dialog')).toBeVisible());
	}}
>
	{#snippet template(args)}
		<div style="display: flex; justify-content: center">
			<Popover {...args} labelledby="popover-title" bind:open>
				{#snippet trigger(props)}
					<Button variant="outline" {...props}>Filters</Button>
				{/snippet}
				<H3 id="popover-title">Filter results</H3>
				<Checkbox label="In stock only" />
				<Checkbox label="Free shipping" />
				<Button onclick={() => (open = false)}>Apply</Button>
			</Popover>
		</div>
	{/snippet}
</Story>
