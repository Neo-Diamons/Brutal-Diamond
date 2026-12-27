<script lang="ts">
	import Input from '#lib/primitives/form/input/Input.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(24rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Sign in</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<Input id="signin-email" label="Email" type="email" placeholder="you@example.com" />
				<Input
					id="signin-password"
					label="Password"
					type="password"
					placeholder="Your password"
					revealable
				/>
				<div class="between">
					<Checkbox label="Keep me signed in" checked />
					<Button variant="link" size="sm">Forgot your password?</Button>
				</div>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button>Sign in</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.between {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
