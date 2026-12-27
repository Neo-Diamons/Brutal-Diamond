<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import Button from '#lib/primitives/button/Button.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
</script>

<Card.Root style="max-height: 21rem; max-width: 24rem">
	<Card.Header divided>
		<H3>Terms of Service</H3>
		<P>Review the terms before accepting the agreement.</P>
	</Card.Header>
	<Card.Content aria-label="Terms">
		<P>
			We may update features or limits as the service evolves. When those changes materially affect
			your workflow, we will notify your workspace administrators.
		</P>
		<P>
			By continuing, you agree to keep your account credentials secure and to follow your
			organization's acceptable use policies.
		</P>
	</Card.Content>
	<Card.Footer>
		<Button variant="outline">Decline</Button>
		<Button>Accept</Button>
	</Card.Footer>
</Card.Root>
