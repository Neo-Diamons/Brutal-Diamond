<script lang="ts">
	import { Shell } from '#lib/primitives/layout/shell';

	import { P, H1 } from '#lib/primitives/typography';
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
