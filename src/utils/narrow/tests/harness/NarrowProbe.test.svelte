<script lang="ts">
	import { getNarrow } from '#lib/utils/narrow/narrow-context';

	let { name }: { name: string } = $props();

	const narrow = getNarrow();
</script>

<output aria-label={name}>{narrow.current ? 'narrow' : 'wide'}</output>
