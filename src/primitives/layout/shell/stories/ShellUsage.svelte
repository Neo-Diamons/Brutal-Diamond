<script lang="ts">
	import { P } from '#lib/primitives/typography';
	import { H1 } from '#lib/primitives/typography';
	import { Shell } from '#lib/primitives/layout/shell';
</script>

<div style="height: 100vh">
	<Shell.Root>
		<Shell.Main>
			<div style="padding: var(--space-9)">
				<H1>Page title</H1>
				<P>The page content goes here.</P>
			</div>
		</Shell.Main>
	</Shell.Root>
</div>
