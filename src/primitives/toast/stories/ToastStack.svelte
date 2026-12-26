<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Toaster from '#lib/primitives/toast/Toaster.svelte';
	import { toaster } from '#lib/primitives/toast/toaster.svelte';
</script>

<div style="display: flex; gap: 1rem; padding: 1rem">
	<Button onclick={() => toaster.push('Changes saved')}>Info</Button>
	<Button
		variant="destructive"
		onclick={() => toaster.push('Failed to save', { variant: 'error' })}
	>
		Error
	</Button>
</div>
<Toaster />
