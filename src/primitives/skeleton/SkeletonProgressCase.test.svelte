<script lang="ts">
	import { Progress } from '#lib/primitives/progress';
	import { skeleton } from './Skeleton.svelte';
</script>

<Progress label="Upload" value={40} showValue {@attach skeleton(true)} />
