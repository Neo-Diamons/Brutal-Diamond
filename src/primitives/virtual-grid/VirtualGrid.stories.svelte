<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import { deviceActions } from '#lib/testing/devices';
	import { withScript } from '#lib/docs/source';
	import { primaryImage } from '#lib/testing/primary-image.svelte';
	import { coveredByScrollbar } from '#lib/testing/scrollbar';

	import { Card } from '#lib/primitives/card';
	import ArrowsClockwiseIcon from 'phosphor-svelte/lib/ArrowsClockwiseIcon';
	import { Button } from '#lib/primitives/button';
	import { H2 } from '#lib/primitives/typography';
	import { Notice } from '#lib/primitives/notice';
	import { Spinner } from '#lib/primitives/spinner';

	import VirtualGrid from './VirtualGrid.svelte';
	import storyFile from './VirtualGrid.stories.svelte?raw';

	const { Story } = defineMeta({
		title: 'Primitives/VirtualGrid',
		component: VirtualGrid,
		args: { columns: 3, overscan: 600 },
		argTypes: {
			columns: { control: { type: 'number', min: 1, max: 6 } },
			overscan: { control: { type: 'number', min: 0, max: 2000 } }
		},
		parameters: { layout: 'padded', controls: { include: ['columns', 'overscan'] } }
	});

	const ratios = [1, 0.75, 1.5, 0.66, 1.78, 0.8];

	const captionHeight = 88;

	const tiles = Array.from({ length: 100_000 }, (_, id) => id);

	const photos = Array.from({ length: 5000 }, (_, index) => ({
		id: index,
		ratio: ratios[(index * 7) % ratios.length]
	}));

	function cardHeight(photo: { ratio: number }, width: number): number {
		return width / photo.ratio + captionHeight;
	}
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

	const columnsShown = (canvasElement: HTMLElement): number => {
		const cells = within(canvasElement).getAllByRole('listitem');
		return new Set(cells.map((cell) => cell.style.insetInlineStart)).size;
	};

	const adaptsToTheWidth = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		await waitFor(() => expect(columnsShown(canvasElement)).toBeGreaterThan(2));
		canvasElement.style.width = '390px';

		try {
			await waitFor(() => expect(columnsShown(canvasElement)).toBe(1));
			await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);

			canvasElement.style.width = '834px';
			await waitFor(() => expect(columnsShown(canvasElement)).toBe(3));
		} finally {
			canvasElement.style.width = '';
		}
	};

	const keepsTheDomSmall = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole('region', { name: 'Photos' });
		const mounted = () => canvas.getAllByRole('listitem').length;

		await waitFor(() => expect(mounted()).toBeGreaterThan(0));
		await expect(mounted()).toBeLessThan(100);

		const clipped = Array.from(canvasElement.querySelectorAll('.card-content')).filter(
			(content) => content.scrollHeight > content.clientHeight
		);
		await expect(clipped).toHaveLength(0);
		await expect(coveredByScrollbar(region)).toHaveLength(0);

		region.scrollTo({ top: region.scrollHeight / 2 });
		await waitFor(() => expect(canvas.queryByText('Photo 1')).toBeNull());
		await expect(mounted()).toBeLessThan(100);

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.getByText('Photo 5000')).toBeInTheDocument());

		region.scrollTo({ top: 0 });
		await waitFor(() => expect(region.scrollTop).toBe(0));
	};

	const fixedSize = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole('region', { name: 'Tiles' });

		await waitFor(() => expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(0));
		await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.getByText('Tile 100000')).toBeInTheDocument());
		await expect(canvas.getAllByRole('listitem').length).toBeLessThan(100);

		region.scrollTo({ top: 0 });
		await waitFor(() => expect(region.scrollTop).toBe(0));
	};

	const loadsOnClick = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole('region', { name: 'Photos' });

		await waitFor(() => expect(canvas.getByRole('heading', { name: 'Photos' })).toBeVisible());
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
		const region = canvas.getByRole('region', { name: 'Photos' });

		await waitFor(() => expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(0));
		await expect(canvas.getByText('30 photos')).toBeInTheDocument();

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.getByText('60 photos')).toBeInTheDocument());

		region.scrollTo({ top: region.scrollHeight });
		await waitFor(() => expect(canvas.getByText('90 photos')).toBeInTheDocument());
	};
</script>

<Story
	name="Default"
	play={keepsTheDomSmall}
	parameters={{
		docs: {
			canvas: { additionalActions: deviceActions() },
			source: {
				language: 'svelte',
				transform: withScript(storyFile, ['captionHeight', 'cardHeight'])
			}
		}
	}}
>
	{#snippet template(args)}
		<VirtualGrid
			label="Photos"
			viewportHeight="28rem"
			columns={args.columns}
			overscan={args.overscan}
			items={photos}
			size={cardHeight}
			key={(photo) => photo.id}
		>
			{#snippet item(photo)}
				<Card.Root class="fill">
					<Card.Media src={placeholder.src} alt="Photo {photo.id + 1}" />
					<Card.Content>
						<strong>Photo {photo.id + 1}</strong>
						<small>Ratio {photo.ratio}</small>
					</Card.Content>
				</Card.Root>
			{/snippet}
		</VirtualGrid>
	{/snippet}
</Story>

<Story
	name="Responsive columns"
	play={adaptsToTheWidth}
	parameters={{
		docs: {
			canvas: { additionalActions: deviceActions() },
			source: {
				language: 'svelte',
				transform: withScript(storyFile, ['captionHeight', 'cardHeight'])
			}
		}
	}}
>
	{#snippet template()}
		<VirtualGrid
			label="Photos"
			viewportHeight="28rem"
			items={photos}
			size={cardHeight}
			columns={(width) => Math.max(1, Math.floor(width / 220))}
			key={(photo) => photo.id}
		>
			{#snippet item(photo)}
				<Card.Root class="fill">
					<Card.Media src={placeholder.src} alt="Photo {photo.id + 1}" />
					<Card.Content>
						<strong>Photo {photo.id + 1}</strong>
						<small>Ratio {photo.ratio}</small>
					</Card.Content>
				</Card.Root>
			{/snippet}
		</VirtualGrid>
	{/snippet}
</Story>

<Story
	name="Fixed size"
	play={fixedSize}
	parameters={{ docs: { canvas: { additionalActions: deviceActions() } } }}
>
	{#snippet template()}
		<VirtualGrid
			label="Tiles"
			viewportHeight="28rem"
			items={tiles}
			columns={(width) => Math.max(2, Math.floor(width / 140))}
			cellSize={(width) => width}
		>
			{#snippet item(tile)}
				<Card.Root class="fill">
					<Card.Media src={placeholder.src} alt="Tile {tile + 1}" />
					<Card.Content>
						<small>Tile {tile + 1}</small>
					</Card.Content>
				</Card.Root>
			{/snippet}
		</VirtualGrid>
	{/snippet}
</Story>

<Story
	name="Load more"
	play={loadsOnClick}
	parameters={{
		docs: {
			canvas: { additionalActions: deviceActions() },
			source: {
				language: 'svelte',
				transform: withScript(storyFile, [
					'captionHeight',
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
	{#snippet template(args)}
		<VirtualGrid
			label="Photos"
			viewportHeight="28rem"
			columns={args.columns}
			overscan={args.overscan}
			items={loaded}
			cellSize={(width) => width + captionHeight}
		>
			{#snippet header()}
				<div class="heading">
					<H2>Photos</H2>
				</div>
			{/snippet}
			{#snippet item(id)}
				<Card.Root class="fill">
					<Card.Media src={placeholder.src} alt="Photo {id + 1}" />
					<Card.Content>
						<strong>Photo {id + 1}</strong>
					</Card.Content>
				</Card.Root>
			{/snippet}
			{#snippet footer()}
				<div class="more">
					{#if loaded.length >= total}
						<Notice>That is all the photos.</Notice>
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
		</VirtualGrid>
	{/snippet}
</Story>

<Story
	name="Load on scroll"
	play={loadsOnScroll}
	parameters={{
		docs: {
			canvas: { additionalActions: deviceActions() },
			source: {
				language: 'svelte',
				transform: withScript(storyFile, [
					'ratios',
					'captionHeight',
					'cardHeight',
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
	{#snippet template(args)}
		<VirtualGrid
			label="Photos"
			viewportHeight="28rem"
			columns={args.columns}
			overscan={args.overscan}
			items={streamed}
			size={(id, width) => cardHeight({ ratio: ratios[(id * 7) % ratios.length] }, width)}
			onreachend={streamMore}
		>
			{#snippet item(id)}
				<Card.Root class="fill">
					<Card.Media src={placeholder.src} alt="Photo {id + 1}" />
					<Card.Content>
						<strong>Photo {id + 1}</strong>
					</Card.Content>
				</Card.Root>
			{/snippet}
		</VirtualGrid>
		<p class="status">
			{#if streaming}<Spinner size="sm" messages={{ label: 'Loading more photos' }} />{/if}
			{streamed.length} photos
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
	:global(.fill) {
		block-size: 100%;
	}
	:global(.fill) :global(.card-media) {
		flex: 1;
		min-block-size: 0;
		--card-media-height: 100%;
	}
	:global(.fill) :global(.card-content) {
		flex: none;
	}
</style>
