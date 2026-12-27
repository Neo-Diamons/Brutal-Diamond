<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import { Menu } from '#lib/primitives/menu';
	import { Caption, H3 } from '#lib/primitives/typography';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import DotsThreeIcon from 'phosphor-svelte/lib/DotsThreeIcon';
	import FileIcon from 'phosphor-svelte/lib/FileIcon';
	import FilePlusIcon from 'phosphor-svelte/lib/FilePlusIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	import LinkIcon from 'phosphor-svelte/lib/LinkIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import SlidersIcon from 'phosphor-svelte/lib/SlidersIcon';
	import StarIcon from 'phosphor-svelte/lib/StarIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';

	type File = { id: number; name: string; size: number; starred: boolean };

	let files = $state<File[]>([
		{ id: 1, name: 'Landing page.fig', size: 24, starred: true },
		{ id: 2, name: 'Brand guide.pdf', size: 8, starred: false },
		{ id: 3, name: 'Hero video.mp4', size: 112, starred: false }
	]);

	let sort = $state('name');

	let showSizes = $state(true);

	let message = $state('Right where you left off.');

	let removed = $state<File>();

	let nextId = 4;

	const shown = $derived(
		[...files].sort((a, b) => (sort === 'size' ? b.size - a.size : a.name.localeCompare(b.name)))
	);

	function add(name: string, size = 0): void {
		files.push({ id: nextId++, name, size, starred: false });
		removed = undefined;
		message = `${name} added`;
	}

	function remove(file: File, outcome: string): void {
		files = files.filter((other) => other.id !== file.id);
		removed = file;
		message = `${file.name} ${outcome}`;
	}

	function restore(): void {
		if (!removed) return;
		files.push(removed);
		message = `${removed.name} restored`;
		removed = undefined;
	}
</script>

<div class="frame">
	<Card.Root>
		<Card.Header>
			<div class="row">
				<H3>Design assets</H3>
				<div class="tools">
					<Menu.Root placement="bottom-end">
						<Menu.Trigger icon aria-label="View options">
							<SlidersIcon weight="bold" aria-hidden="true" />
						</Menu.Trigger>
						<Menu.Content label="View options">
							<Menu.RadioGroup label="Sort by" bind:value={sort}>
								<Menu.RadioItem value="name">Name</Menu.RadioItem>
								<Menu.RadioItem value="size">Size</Menu.RadioItem>
							</Menu.RadioGroup>
							<Menu.CheckboxItem bind:checked={showSizes}>Show sizes</Menu.CheckboxItem>
						</Menu.Content>
					</Menu.Root>
					<Menu.Root placement="bottom-end">
						<Menu.Trigger variant="primary">
							<PlusIcon weight="bold" aria-hidden="true" />New
						</Menu.Trigger>
						<Menu.Content label="New">
							<Menu.Item onselect={() => add('Untitled.fig')}>
								<FilePlusIcon weight="bold" aria-hidden="true" />Design file
							</Menu.Item>
							<Menu.Item onselect={() => add('Untitled folder')}>
								<FolderIcon weight="bold" aria-hidden="true" />Folder
							</Menu.Item>
						</Menu.Content>
					</Menu.Root>
				</div>
			</div>
		</Card.Header>
		<Card.Content>
			<ul>
				{#each shown as file (file.id)}
					<li class="row">
						<span class="name">
							<FileIcon weight="bold" aria-hidden="true" />
							{file.name}
							{#if file.starred}
								<StarIcon weight="fill" aria-label="Favourite" />
							{/if}
						</span>
						<span class="tools">
							{#if showSizes}
								<Caption>{file.size} MB</Caption>
							{/if}
							<Menu.Root placement="bottom-end">
								<Menu.Trigger icon aria-label="Actions for {file.name}">
									<DotsThreeIcon weight="bold" aria-hidden="true" />
								</Menu.Trigger>
								<Menu.Content label="Actions for {file.name}">
									<Menu.CheckboxItem bind:checked={file.starred}>Favourite</Menu.CheckboxItem>
									<Menu.Item onselect={() => add(`Copy of ${file.name}`, file.size)}>
										<CopyIcon weight="bold" aria-hidden="true" />Duplicate
									</Menu.Item>
									<Menu.Item onselect={() => (message = `Link to ${file.name} copied`)}>
										<LinkIcon weight="bold" aria-hidden="true" />Copy link
									</Menu.Item>
									<Menu.Sub>
										<Menu.SubTrigger>
											<FolderIcon weight="bold" aria-hidden="true" />Move to
										</Menu.SubTrigger>
										<Menu.SubContent label="Move to">
											<Menu.Item onselect={() => remove(file, 'moved to Marketing')}>
												Marketing
											</Menu.Item>
											<Menu.Item onselect={() => remove(file, 'moved to Archive')}>
												Archive
											</Menu.Item>
										</Menu.SubContent>
									</Menu.Sub>
									<Menu.Item variant="destructive" onselect={() => remove(file, 'deleted')}>
										<TrashIcon weight="bold" aria-hidden="true" />Delete
									</Menu.Item>
								</Menu.Content>
							</Menu.Root>
						</span>
					</li>
				{/each}
			</ul>
		</Card.Content>
		<Card.Footer>
			<div class="row status">
				<span role="status"><Caption>{message}</Caption></span>
				{#if removed}
					<Button size="sm" variant="outline" onclick={restore}>Undo</Button>
				{/if}
			</div>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.frame {
		width: min(32rem, 90vw);
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row,
	.tools,
	.name {
		display: flex;
		align-items: center;
		gap: var(--gap-sm);
	}

	.row {
		justify-content: space-between;
	}

	.status {
		width: 100%;
	}
</style>
