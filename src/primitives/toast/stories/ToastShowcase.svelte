<script lang="ts">
	import { toaster } from '#lib/primitives/toast/toaster.svelte';
	import Toaster from '#lib/primitives/toast/Toaster.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	let url = $state('https://api.example.com');
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Environment variables</H3>
		</Card.Header>
		<Card.Content>
			<Input label="API_URL" bind:value={url} />
		</Card.Content>
		<Card.Footer>
			<Button
				variant="outline"
				onclick={() => toaster.push('Could not reach the server', { variant: 'error' })}
			>
				Test connection
			</Button>
			<Button onclick={() => toaster.push('Variables saved')}>Save</Button>
		</Card.Footer>
	</Card.Root>
</div>
<Toaster />
