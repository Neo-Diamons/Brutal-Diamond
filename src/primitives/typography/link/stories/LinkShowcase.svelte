<script lang="ts">
	import Link from '#lib/primitives/typography/link/Link.svelte';
	import { Card } from '#lib/primitives/card';
	import { P } from '#lib/primitives/typography';
	import { H3 } from '#lib/primitives/typography';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Connect your repository</H3>
		</Card.Header>
		<Card.Content>
			<P>
				Pick a provider, then follow the <Link href="#quickstart">five minute quickstart</Link>.
				Teams on a self-hosted server should read <Link href="#self-hosted" variant="secondary">
					this first
				</Link>.
			</P>
		</Card.Content>
		<Card.Footer>
			<Link href="#terms" variant="plain">Terms</Link>
			<Link href="#privacy" variant="plain">Privacy</Link>
			<Link href="#status" variant="plain">Status</Link>
		</Card.Footer>
	</Card.Root>
</div>
