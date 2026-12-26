<script lang="ts">
	import { getNarrow } from '#lib/utils/narrow/narrow-context';

	const narrow = getNarrow();
</script>

<output>{narrow.current ? 'deep narrow' : 'deep wide'}</output>
