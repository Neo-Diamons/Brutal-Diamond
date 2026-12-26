<script lang="ts">
	import { Button } from '#lib/primitives/button';
	import Spinner from '#lib/primitives/spinner/Spinner.svelte';
</script>

<Button disabled><Spinner size="sm" messages={{ label: 'Saving' }} /> Saving</Button>
