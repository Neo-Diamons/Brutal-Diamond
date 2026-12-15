<script lang="ts">
	import { Textarea } from '#lib/primitives/form';
	import { skeleton } from './Skeleton.svelte';
</script>

<Textarea label="Bio" rows={3} {@attach skeleton(true)} />
