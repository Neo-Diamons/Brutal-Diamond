<script lang="ts">
	import { Caption, H1, H2, H3, Link, P } from '#lib/primitives/typography';

	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import { Card } from '#lib/primitives/card';
	import Notice from '#lib/primitives/notice/Notice.svelte';
	import Separator from '#lib/primitives/separator/Separator.svelte';

	const figures = [
		{ value: '2×', label: 'Faster deploys' },
		{ value: '48 s', label: 'Median preview' },
		{ value: '0', label: 'Config changes' }
	];
</script>

<article>
	<Card.Root>
		<Card.Content>
			<div class="stack">
				<div class="row">
					<Badge>NEW</Badge>
					<Caption>Changelog · 12 March · 3 min read</Caption>
				</div>
				<H1>Deploys are twice as fast</H1>
				<P>Builds now reuse cached layers between branches. There is nothing to configure.</P>
				<div class="row">
					<Avatar name="Ada Lovelace" alt="" />
					<div>
						<strong>Ada Lovelace</strong>
						<div><Caption>Engineering lead</Caption></div>
					</div>
				</div>
				<Separator />
				<dl>
					{#each figures as figure (figure.label)}
						<div>
							<dt><Caption>{figure.label}</Caption></dt>
							<dd><H2>{figure.value}</H2></dd>
						</div>
					{/each}
				</dl>
				<Separator />
				<H2>What changed</H2>
				<P>
					Dependencies are restored before your sources are copied, so a change to one file no
					longer reinstalls everything.
				</P>
				<H3>Before you upgrade</H3>
				<Notice>Remove any manual cache step: it now slows the build down.</Notice>
				<P>Then follow the <Link href="#migration">migration guide</Link>.</P>
			</div>
		</Card.Content>
	</Card.Root>
</article>

<style>
	article {
		inline-size: min(36rem, 90vw);
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-lg);
		padding: var(--space-5);
	}

	.stack :global(:is(h1, h2, h3, p)),
	dd {
		margin: 0;
	}

	.row {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
	}

	dl {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--gap-md);
		margin: 0;
		text-align: center;
	}
</style>
