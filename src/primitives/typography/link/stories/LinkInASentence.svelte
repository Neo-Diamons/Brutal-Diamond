<script lang="ts">
	import Link from '#lib/primitives/typography/link/Link.svelte';

	import { P } from '#lib/primitives/typography/p';
</script>

<div style="width: 32rem">
	<P>
		Body copy can hold a <Link href="#primary">primary link</Link> or a
		<Link href="#secondary" variant="secondary">secondary link</Link>, or a
		<Link href="#plain" variant="plain">plain link</Link> that keeps the colour of the text. Hover any
		of them to underline it.
	</P>
</div>
