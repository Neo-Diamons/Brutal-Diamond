<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import Link from '../typography/link/Link.svelte';
	import P from '../typography/p/P.svelte';
	import Tooltip from './Tooltip.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Tooltip',
		component: Tooltip,
		args: { placement: 'bottom', delay: 300 },
		argTypes: {
			placement: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] }
		}
	});
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.hover(canvas.getByRole('link', { name: 'Svelte' }));
		await waitFor(() => expect(canvas.getByRole('tooltip')).toBeVisible());
	}}
>
	{#snippet template(args)}
		<div style="padding: 4rem">
			<P>
				Built with
				<Tooltip {...args}>
					{#snippet trigger({ describedby })}
						<Link href="https://svelte.dev" aria-describedby={describedby}>Svelte</Link>
					{/snippet}
					<strong>Svelte</strong>: a compiler-based framework for building user interfaces.
				</Tooltip>
				and a handful of CSS variables.
			</P>
		</div>
	{/snippet}
</Story>

<Story name="Top, no delay" args={{ placement: 'top', delay: 0 }}>
	{#snippet template(args)}
		<div style="padding: 4rem">
			<P>
				Hover
				<Tooltip {...args}>
					{#snippet trigger({ describedby })}
						<Link href="https://svelte.dev" aria-describedby={describedby}>this link</Link>
					{/snippet}
					A quick preview of where it leads.
				</Tooltip>
				for a preview.
			</P>
		</div>
	{/snippet}
</Story>
