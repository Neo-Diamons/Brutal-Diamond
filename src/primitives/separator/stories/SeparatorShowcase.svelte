<script lang="ts">
	import Link from '#lib/primitives/typography/link/Link.svelte';
	import Separator from '#lib/primitives/separator/Separator.svelte';
	import { Card } from '#lib/primitives/card';
	import { P } from '#lib/primitives/typography';
	import { H3 } from '#lib/primitives/typography';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(22rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Ada Lovelace</H3>
		</Card.Header>
		<Card.Content>
			<P>ada@example.com</P>
			<Separator />
			<div class="row">
				<span>18 projects</span>
				<Separator orientation="vertical" decorative />
				<span>204 deploys</span>
				<Separator orientation="vertical" decorative />
				<span>Admin</span>
			</div>
			<Separator />
			<Link href="#profile">Edit profile</Link>
		</Card.Content>
	</Card.Root>
</div>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gap-md);
	}
</style>
