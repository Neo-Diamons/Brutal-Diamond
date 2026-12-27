<script lang="ts">
	import Spinner from '#lib/primitives/spinner/Spinner.svelte';

	import { Button } from '#lib/primitives/button';
</script>

<Button disabled><Spinner size="sm" messages={{ label: 'Saving' }} /> Saving</Button>
