<script lang="ts">
	import { Dialog } from '#lib/primitives';

	let open = $state(true);
</script>

<button type="button" data-testid="close" onclick={() => (open = false)}>Close</button>
<button type="button" data-testid="reopen" onclick={() => (open = true)}>Reopen</button>

<Dialog label="Settings" bind:open>
	<p>Dialog body</p>
</Dialog>
