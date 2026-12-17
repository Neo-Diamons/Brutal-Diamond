<script lang="ts">
	import { getDrawerContext } from './context';

	const drawer = getDrawerContext();
</script>

<button type="button" onclick={drawer.toggle}>Force toggle</button>
