<script lang="ts">
	import Separator from '#lib/primitives/separator/Separator.svelte';

	import { P } from '#lib/primitives/typography';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-lg); width: 24rem">
	<P>Profile</P>
	<Separator />
	<P>Settings</P>
	<div style="display: flex; gap: 1rem">
		<span>Docs</span>
		<Separator orientation="vertical" />
		<span>Blog</span>
	</div>
</div>
