<script lang="ts">
	import { getVideoMenu } from './context';

	const menu = getVideoMenu('Probe');
</script>

<button type="button" onclick={() => menu.back()}>Probe back</button>
<button type="button" onclick={() => menu.push('ghost')}>Probe ghost</button>
<button
	type="button"
	onclick={() => {
		menu.push('ghost');
		menu.close();
	}}
>
	Probe push and close
</button>
