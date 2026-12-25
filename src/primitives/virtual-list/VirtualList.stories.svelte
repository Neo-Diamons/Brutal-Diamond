<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import { Avatar } from '#lib/primitives/avatar';
	import { Badge } from '#lib/primitives/badge';
	import { Card } from '#lib/primitives/card';
	import { deviceActions } from '#lib/testing/devices';
	import { primaryImage } from '#lib/testing/primary-image.svelte';
	import { withScript } from '#lib/docs/source';
	import { coveredByScrollbar } from '#lib/testing/scrollbar';
	import { List } from '#lib/primitives/list';
	import ArrowsClockwiseIcon from 'phosphor-svelte/lib/ArrowsClockwiseIcon';
	import { Button } from '#lib/primitives/button';
	import { H2 } from '#lib/primitives/typography';
	import { Notice } from '#lib/primitives/notice';
	import { Spinner } from '#lib/primitives/spinner';

	import VirtualList, { type VirtualListMetrics } from './VirtualList.svelte';
	import storyFile from './VirtualList.stories.svelte?raw';

	const { Story } = defineMeta({
		title: 'Primitives/VirtualList',
		component: VirtualList,
		args: { estimate: '4rem', overscan: 5, variant: 'primary', ordered: false },
		argTypes: {
			estimate: { control: 'text' },
			overscan: { control: { type: 'number', min: 0, max: 50 } },
			variant: { control: 'inline-radio', options: ['primary', 'secondary'] },
			ordered: { control: 'boolean' }
		},
		parameters: {
			layout: 'padded',
			controls: { include: ['estimate', 'overscan', 'variant', 'ordered'] }
		}
	});

	const firstNames = ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis', 'Barbara', 'Ken'];
	const lastNames = ['Lovelace', 'Hopper', 'Turing', 'Torvalds', 'Hamilton', 'Ritchie', 'Liskov'];
	const roles = ['Engineer', 'Designer', 'Product manager', 'Support', 'Researcher'];

	const messages = Array.from({ length: 5000 }, (_, index) => ({
		id: index,
		lines: 1 + ((index * 7) % 5)
	}));

	function messageHeight(message: { lines: number }): number {
		return 64 + message.lines * 24;
	}

	const days = Array.from({ length: 60 }, (_, day) => ({
		label: `Day ${day + 1}`,
		cards: Array.from({ length: 1 + ((day * 5) % 9) }, (_, index) => ({
			id: `${day}-${index}`,
			title: `Card ${index + 1}`
		}))
	}));

	const minCardWidth = 120;
	const headerHeight = 40;
	const captionHeight = 64;

	function gridOf({ width, gap }: VirtualListMetrics): { columns: number; cardHeight: number } {
		const columns = Math.max(2, Math.floor((width + gap) / (minCardWidth + gap)));
		const columnWidth = (width - (columns - 1) * gap) / columns;
		return { columns, cardHeight: columnWidth + captionHeight };
	}

	function groupHeight(cardCount: number, metrics: VirtualListMetrics): number {
		const { columns, cardHeight } = gridOf(metrics);
		const rows = Math.ceil(cardCount / columns);
		return headerHeight + metrics.gap + rows * cardHeight + (rows - 1) * metrics.gap;
	}

	const people = Array.from({ length: 10000 }, (_, index) => ({
		id: index,
		name: `${firstNames[index % firstNames.length]} ${lastNames[(index * 3) % lastNames.length]}`,
		role: roles[index % roles.length],
		unread: index % 4 === 0 ? String((index % 9) + 1) : undefined
	}));
</script>

<script lang="ts">
	const pageSize = 30;

	const total = 150;

	function fetchPage(from: number, count: number): Promise<number[]> {
		return new Promise((resolve) => {
			setTimeout(() => resolve(Array.from({ length: count }, (_, index) => from + index)), 400);
		});
	}

	let loaded = $state(Array.from({ length: pageSize }, (_, id) => id));

	let loading = $state(false);

	async function loadMore(): Promise<void> {
		if (loading || loaded.length >= total) return;

		loading = true;
		loaded.push(...(await fetchPage(loaded.length, Math.min(pageSize, total - loaded.length))));
		loading = false;
	}

	let streamed = $state(Array.from({ length: pageSize }, (_, id) => id));

	let streaming = $state(false);

	async function streamMore(): Promise<void> {
		if (streaming) return;

		streaming = true;
		streamed.push(...(await fetchPage(streamed.length, pageSize)));
		streaming = false;
	}

	const placeholder = primaryImage(400, 400);

	const keepsTheDomSmall = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole('region', { name: 'People' });
		const mounted = () => canvas.getAllByRole('button').length;

		await waitFor(() => expect(mounted()).toBeGreaterThan(0));
		await expect(mounted()).toBeLessThan(100);
		await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight * 50);
		await expect(coveredByScrollbar(region)).toHaveLength(0);

		region.scrollTo({ top: region.scrollHeight / 2 });
		await waitFor(() => expect(canvas.queryByText('Ada Lovelace')).toBeNull());
		await expect(mounted()).toBeLessThan(100);

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.getAllByText(/./).length).toBeGreaterThan(0));
		await expect(mounted()).toBeLessThan(100);

		region.scrollTo({ top: 0 });
		await waitFor(() => expect(region.scrollTop).toBe(0));
	};

	const groupedRows = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole('region', { name: 'Days' });

		await waitFor(() => expect(canvas.getByText(/^Day 1\b/)).toBeVisible());
		await expect(canvasElement.querySelectorAll('.card').length).toBeLessThan(80);
		await expect(coveredByScrollbar(region)).toHaveLength(0);

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.queryByText(/^Day 1\b/)).toBeNull());
		await expect(canvasElement.querySelectorAll('.card').length).toBeLessThan(80);

		region.scrollTo({ top: 0 });
		await waitFor(() => expect(region.scrollTop).toBe(0));

		const columnsShown = () => {
			const cards = canvasElement.querySelector('.days li > div');
			return cards ? getComputedStyle(cards).gridTemplateColumns.split(' ').length : 0;
		};
		await waitFor(() => expect(columnsShown()).toBeGreaterThan(3));
		const wide = columnsShown();
		canvasElement.style.width = '390px';

		try {
			await waitFor(() => expect(columnsShown()).toBeLessThan(wide));
			await expect(canvasElement.querySelectorAll('.card').length).toBeLessThan(120);
			await expect(canvas.getByText(/^Day 1\b/)).toBeVisible();
		} finally {
			canvasElement.style.width = '';
		}
	};

	const loadsOnClick = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole('region', { name: 'People' });

		await waitFor(() => expect(canvas.getByRole('heading', { name: 'People' })).toBeVisible());
		await waitFor(() => expect(region.scrollHeight).toBeGreaterThan(region.clientHeight));
		region.scrollTo({ top: region.scrollHeight });
		const button = await canvas.findByRole('button', { name: /Load more/ });
		await waitFor(() => expect(button).toBeVisible());
		const before = region.scrollHeight;

		await userEvent.click(button);
		await waitFor(() => expect(region.scrollHeight).toBeGreaterThan(before));
	};

	const loadsOnScroll = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole('region', { name: 'People' });

		await waitFor(() => expect(canvas.getAllByRole('button').length).toBeGreaterThan(0));
		await expect(canvas.getByText('30 people')).toBeInTheDocument();

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.getByText('60 people')).toBeInTheDocument());

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.getByText('90 people')).toBeInTheDocument());
	};

	const skipsToTheEnd = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole('region');

		await waitFor(() => expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(0));
		await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.queryAllByRole('listitem').length).toBeGreaterThan(0));
		await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);
		await waitFor(() =>
			expect(region.scrollHeight - region.scrollTop - region.clientHeight).toBeLessThan(2)
		);

		region.scrollTo({ top: 0 });
		await waitFor(() => expect(region.scrollTop).toBe(0));
	};
</script>

<Story name="Default" play={keepsTheDomSmall}>
	{#snippet template(args)}
		<VirtualList
			label="People"
			viewportHeight="24rem"
			{...args}
			items={people}
			key={(person) => person.id}
			class="people"
		>
			{#snippet item(person)}
				<List.Item badge={person.unread}>
					<Avatar name={person.name} />
					<span class="person">
						<strong>{person.name}</strong>
						<small>{person.role}</small>
					</span>
				</List.Item>
			{/snippet}
		</VirtualList>
	{/snippet}
</Story>

<Story name="Full height" play={keepsTheDomSmall}>
	{#snippet template()}
		<VirtualList
			label="People"
			viewportHeight="24rem"
			items={people}
			height="calc({people.length} * (4rem + var(--list-gap)))"
			key={(person) => person.id}
			class="people"
		>
			{#snippet item(person)}
				<List.Item badge={person.unread}>
					<Avatar name={person.name} />
					<span class="person">
						<strong>{person.name}</strong>
						<small>{person.role}</small>
					</span>
				</List.Item>
			{/snippet}
		</VirtualList>
	{/snippet}
</Story>

<Story
	name="Computed heights"
	play={skipsToTheEnd}
	parameters={{
		docs: { source: { language: 'svelte', transform: withScript(storyFile, ['messageHeight']) } }
	}}
>
	{#snippet template()}
		<VirtualList
			label="Messages"
			viewportHeight="24rem"
			items={messages}
			size={messageHeight}
			key={(message) => message.id}
		>
			{#snippet item(message)}
				<li class="message" style:block-size="{messageHeight(message)}px">
					<strong>Message {message.id + 1}</strong>
					<span>{message.lines} {message.lines === 1 ? 'line' : 'lines'}</span>
				</li>
			{/snippet}
		</VirtualList>
	{/snippet}
</Story>

<Story
	name="Grouped rows"
	play={groupedRows}
	parameters={{
		docs: {
			canvas: { additionalActions: deviceActions() },
			source: {
				language: 'svelte',
				transform: withScript(storyFile, ['minCardWidth', 'gridOf', 'groupHeight'])
			}
		}
	}}
>
	{#snippet template()}
		<VirtualList
			class="days"
			label="Days"
			viewportHeight="30rem"
			items={days}
			size={(day, _, metrics) => groupHeight(day.cards.length, metrics)}
			key={(day) => day.label}
		>
			{#snippet item(day, index, metrics)}
				{const { columns, cardHeight } = $derived(gridOf(metrics))}
				<li
					aria-posinset={index + 1}
					aria-setsize={days.length}
					style:block-size="{groupHeight(day.cards.length, metrics)}px"
				>
					<h3 style:block-size="{headerHeight}px">
						{day.label}
						<Badge variant="outline">{day.cards.length}</Badge>
					</h3>
					<div style:--columns={columns} style:--card-height="{cardHeight}px">
						{#each day.cards as card (card.id)}
							<Card.Root>
								<Card.Media src={placeholder.src} alt={card.title} />
								<Card.Content>{card.title}</Card.Content>
							</Card.Root>
						{/each}
					</div>
				</li>
			{/snippet}
		</VirtualList>
	{/snippet}
</Story>

<Story
	name="Load more"
	play={loadsOnClick}
	parameters={{
		docs: {
			source: {
				language: 'svelte',
				transform: withScript(storyFile, [
					'pageSize',
					'total',
					'fetchPage',
					'loaded',
					'loading',
					'loadMore'
				])
			}
		}
	}}
>
	{#snippet template()}
		<VirtualList
			label="People"
			viewportHeight="24rem"
			items={loaded}
			estimate="4rem"
			class="people"
		>
			{#snippet header()}
				<div class="heading">
					<H2>People</H2>
				</div>
			{/snippet}
			{#snippet item(id)}
				<List.Item>
					<Avatar name={people[id].name} />
					<span class="person">
						<strong>{people[id].name}</strong>
						<small>{people[id].role}</small>
					</span>
				</List.Item>
			{/snippet}
			{#snippet footer()}
				<div class="more">
					{#if loaded.length >= total}
						<Notice>That is all the people.</Notice>
					{:else}
						<Button variant="secondary" block disabled={loading} onclick={loadMore}>
							{#if loading}
								<Spinner size="sm" messages={{ label: 'Loading' }} />
							{:else}
								<ArrowsClockwiseIcon weight="bold" aria-hidden="true" />
							{/if}
							Load more
						</Button>
					{/if}
				</div>
			{/snippet}
		</VirtualList>
	{/snippet}
</Story>

<Story
	name="Load on scroll"
	play={loadsOnScroll}
	parameters={{
		docs: {
			source: {
				language: 'svelte',
				transform: withScript(storyFile, [
					'pageSize',
					'fetchPage',
					'streamed',
					'streaming',
					'streamMore'
				])
			}
		}
	}}
>
	{#snippet template()}
		<VirtualList
			label="People"
			viewportHeight="24rem"
			items={streamed}
			estimate="4rem"
			onreachend={streamMore}
			class="people"
		>
			{#snippet item(id)}
				<List.Item>
					<Avatar name={people[id].name} />
					<span class="person">
						<strong>{people[id].name}</strong>
						<small>{people[id].role}</small>
					</span>
				</List.Item>
			{/snippet}
		</VirtualList>
		<p class="status">
			{#if streaming}<Spinner size="sm" messages={{ label: 'Loading more people' }} />{/if}
			{streamed.length} people
		</p>
	{/snippet}
</Story>

<style>
	.heading {
		padding-block: var(--gap-md);
	}
	.more {
		padding-block: var(--gap-lg) var(--gap-md);
	}
	.status {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
	}
	:global(.people) {
		--list-content-display: flex;
		--list-content-align: center;
		--list-content-gap: var(--gap-md);
		--list-badge-order: 1;
	}
	.person {
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
	}
	:global(.days) {
		--list-gap: calc(var(--gap-md) + var(--shadow-offset) * 2);
	}
	:global(.days) :global(li) {
		display: flex;
		flex-direction: column;
		gap: var(--list-gap);
	}
	:global(.days) :global(h3) {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
		margin: 0;
	}
	:global(.days) :global(li > div) {
		display: grid;
		grid-template-columns: repeat(var(--columns), 1fr);
		grid-auto-rows: var(--card-height);
		gap: var(--list-gap);
	}
	:global(.days) :global(.card) {
		block-size: 100%;
	}
	:global(.days) :global(.card-media) {
		flex: 1;
		min-block-size: 0;
		--card-media-height: 100%;
	}
	:global(.days) :global(.card-content) {
		flex: none;
	}
	.message {
		display: flex;
		flex-direction: column;
		padding: var(--gap-md);
		overflow: hidden;
		border: var(--border-thin);
		list-style: none;
		box-sizing: border-box;
	}
	.person small {
		font-weight: normal;
	}
</style>
