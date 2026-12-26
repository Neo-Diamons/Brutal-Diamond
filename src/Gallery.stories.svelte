<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import {
		Accordion,
		Avatar,
		Badge,
		Button,
		Caption,
		Card,
		Checkbox,
		Combobox,
		Confirmation,
		Dialog,
		Drawer,
		Field,
		Form,
		H1,
		H2,
		H3,
		Input,
		InputFile,
		InputNumber,
		Kbd,
		Label,
		Link,
		List,
		Menu,
		Navbar,
		Notice,
		P,
		Pagination,
		Popover,
		Progress,
		Radio,
		Rail,
		Select,
		Separator,
		Sheet,
		Shell,
		Sidebar,
		Skeleton,
		skeleton,
		Slider,
		Spinner,
		Switch,
		Table,
		Tabs,
		Textarea,
		Toaster,
		toaster,
		Tooltip,
		Video,
		VirtualGrid,
		VirtualList
	} from './primitives';

	import PaperPlaneIcon from 'phosphor-svelte/lib/PaperPlaneIcon';
	import UsersIcon from 'phosphor-svelte/lib/UsersIcon';
	import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	import HouseIcon from 'phosphor-svelte/lib/HouseIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import LightningIcon from 'phosphor-svelte/lib/LightningIcon';
	import FunnelIcon from 'phosphor-svelte/lib/FunnelIcon';
	import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import EnvelopeSimpleIcon from 'phosphor-svelte/lib/EnvelopeSimpleIcon';
	import ShareNetworkIcon from 'phosphor-svelte/lib/ShareNetworkIcon';
	import ArchiveIcon from 'phosphor-svelte/lib/ArchiveIcon';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import TrayIcon from 'phosphor-svelte/lib/TrayIcon';
	import { expect, within } from 'storybook/test';
	import sampleVideo from '#lib/primitives/video/testing/sample-clip.webm?url';

	const { Story } = defineMeta({
		title: 'Overview/Gallery',
		tags: ['!autodocs'],
		parameters: { layout: 'fullscreen', options: { showPanel: false } }
	});
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { BadgeVariant } from './primitives';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

	type Step = {
		title: string;
		status: string;
		variant: BadgeVariant;
		duration: string;
		log: string;
		open: boolean;
	};

	const virtualRows = Array.from({ length: 5000 }, (_, index) => `Row ${index + 1}`);

	let listActive = $state('All items');
	let layoutSection = $state('inbox');
	let shellSection = $state('inbox');
	let tab = $state('overview');
	let url = $state('');
	let price = $state<number | null>(19.9);
	let fieldEmail = $state('');
	const fieldEmailError = $derived(
		fieldEmail && !fieldEmail.includes('@') ? 'Enter a valid email.' : undefined
	);
	let formSubmitted = $state(false);
	let formName = $state('');
	let formMessage = $state('');
	const formNameError = $derived(
		formSubmitted && !formName.trim() ? 'Tell us your name.' : undefined
	);
	const formMessageError = $derived(
		formSubmitted && formMessage.trim().length < 10 ? 'Write at least 10 characters.' : undefined
	);
	let filtersOpen = $state(false);
	let menuGrid = $state(true);
	let menuSort = $state('name');
	let tableSort = $state<'ascending' | 'descending'>('ascending');
	const tableData: { name: string; status: string; variant: BadgeVariant; hours: number }[] = [
		{ name: 'Ada Lovelace', status: 'Active', variant: 'primary', hours: 42 },
		{ name: 'Grace Hopper', status: 'Review', variant: 'secondary', hours: 37 },
		{ name: 'Linus Torvalds', status: 'Active', variant: 'primary', hours: 51 },
		{ name: 'Alan Turing', status: 'Away', variant: 'secondary', hours: 39 }
	];
	const tableRows = $derived(
		[...tableData].sort(
			(a, b) => a.name.localeCompare(b.name) * (tableSort === 'ascending' ? 1 : -1)
		)
	);
	let notes = $state('');
	let plan = $state('free');
	let notifications = $state(true);
	let volume = $state(40);
	let navSection = $state('home');
	let sheetOpen = $state(false);
	let currentPage = $state(5);
	let channels = $state({ email: true, sms: false, push: false });

	const channelCount = $derived(Object.values(channels).filter(Boolean).length);
	const allChannels = $derived(channelCount === 3);
	const someChannels = $derived(channelCount > 0 && channelCount < 3);

	function toggleChannels(): void {
		const next = !allChannels;
		channels = { email: next, sms: next, push: next };
	}
	const steps: Step[] = [
		{
			title: 'Validate request',
			status: 'OK',
			variant: 'primary',
			duration: '3 ms',
			log: 'POST /api/orders: 4 items, schema valid.',
			open: false
		},
		{
			title: 'Check stock',
			status: 'WARN',
			variant: 'secondary',
			duration: '42 ms',
			log: 'Low stock on sku B-0007: 1 unit left.',
			open: false
		},
		{
			title: 'Charge card',
			status: 'FAILED',
			variant: 'destructive',
			duration: '1204 ms',
			log: '402 card_declined (insufficient_funds), 3 retries.',
			open: true
		},
		{
			title: 'Send email',
			status: 'SKIPPED',
			variant: 'outline',
			duration: '-',
			log: 'Skipped: previous step failed.',
			open: false
		}
	];

	/**
	 * Builds the docs URL of a story from the manager URL, so the selected globals (theme, mode) are
	 * kept.
	 *
	 * @param title - Storybook title of the story, such as `Primitives/Form/Input`.
	 */
	function storyHref(title: string): string {
		const params = new SvelteURLSearchParams(window.parent.location.search);
		params.set('path', `/docs/${title.toLowerCase().replaceAll('/', '-')}--docs`);
		return `${window.parent.location.pathname}?${params}`;
	}
</script>

<Story
	name="All primitives"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const links = canvas.getAllByRole('link', { name: /^View story/ });
		await expect(links).toHaveLength(44);
		await expect(canvas.getByRole('link', { name: 'View story, Form/Input' })).toHaveAttribute(
			'href',
			expect.stringContaining('primitives-form-input--docs')
		);
	}}
>
	{#snippet template()}
		{#snippet showcase(name: string, title: string, content: Snippet)}
			<section class="showcase">
				<header class="showcase-header">
					<Label>{name}</Label>
					<Caption>
						<Link
							variant="secondary"
							href={storyHref(title)}
							onclick={(event) => {
								event.preventDefault();
								window.parent.location.href = storyHref(title);
							}}
							target="_top"
							aria-label="View story, {name}"
						>
							View story
						</Link>
					</Caption>
				</header>
				<div class="cell">{@render content()}</div>
			</section>
		{/snippet}

		{#snippet buttons()}
			<div class="row">
				<Button onclick={() => toaster.push('Primary clicked')}>Primary</Button>
				<Button variant="secondary" onclick={() => toaster.push('Secondary clicked')}>
					Secondary
				</Button>
				<Button variant="outline" onclick={() => toaster.push('Outline clicked')}>Outline</Button>
				<Button variant="destructive" onclick={() => toaster.push('Destructive clicked')}>
					Destructive
				</Button>
				<Button variant="ghost" onclick={() => toaster.push('Ghost clicked')}>Ghost</Button>
				<Button variant="link" onclick={() => toaster.push('Link clicked')}>Link</Button>
			</div>
		{/snippet}

		{#snippet cards()}
			<Card.Root>
				<Card.Header><H3>Card title</H3></Card.Header>
				<Card.Content><P>Header, content and footer.</P></Card.Content>
				<Card.Footer>
					<Button variant="outline" onclick={() => toaster.push('Cancelled')}>Cancel</Button>
					<Button onclick={() => toaster.push('Changes saved')}>Save</Button>
				</Card.Footer>
			</Card.Root>
		{/snippet}

		{#snippet confirmations()}
			<Confirmation itemName="Item" onconfirm={() => toaster.push('Item deleted')} />
		{/snippet}

		{#snippet dialogs()}
			<Dialog label="Example dialog">
				{#snippet trigger({ open })}
					<Button onclick={open}>Open dialog</Button>
				{/snippet}
				<Card.Root>
					<Card.Header><H3>Hello</H3></Card.Header>
					<Card.Content><P>Press Escape or click the backdrop to dismiss.</P></Card.Content>
				</Card.Root>
			</Dialog>
		{/snippet}

		{#snippet menus()}
			<Menu.Root>
				<Menu.Trigger>
					<LightningIcon weight="bold" aria-hidden="true" />
					Actions
				</Menu.Trigger>
				<Menu.Content label="Actions">
					<Menu.Label>ada@example.com</Menu.Label>
					<Menu.Group label="Document">
						<Menu.Item shortcut="⌘E" onselect={() => toaster.push('Edit')}>
							<PencilSimpleIcon weight="bold" aria-hidden="true" />
							Edit
						</Menu.Item>
						<Menu.Item shortcut="⌘D" onselect={() => toaster.push('Duplicated')}>
							<CopyIcon weight="bold" aria-hidden="true" />
							Duplicate
						</Menu.Item>
						<Menu.Item disabled>
							<ArchiveIcon weight="bold" aria-hidden="true" />
							Archive
						</Menu.Item>
						<Menu.Sub>
							<Menu.SubTrigger>
								<ShareNetworkIcon weight="bold" aria-hidden="true" />
								Share
							</Menu.SubTrigger>
							<Menu.SubContent label="Share">
								<Menu.Item onselect={() => toaster.push('Mail')}>
									<EnvelopeSimpleIcon weight="bold" aria-hidden="true" />
									Mail
								</Menu.Item>
								<Menu.Item onselect={() => toaster.push('Chat')}>
									<ChatCircleIcon weight="bold" aria-hidden="true" />
									Chat
								</Menu.Item>
								<Menu.Sub>
									<Menu.SubTrigger>
										<UsersIcon weight="bold" aria-hidden="true" />
										Social
									</Menu.SubTrigger>
									<Menu.SubContent label="Social">
										<Menu.Item onselect={() => toaster.push('Team')}>Team</Menu.Item>
										<Menu.Item onselect={() => toaster.push('Community')}>Community</Menu.Item>
									</Menu.SubContent>
								</Menu.Sub>
							</Menu.SubContent>
						</Menu.Sub>
					</Menu.Group>
					<Menu.Group label="View">
						<Menu.CheckboxItem bind:checked={menuGrid} onselect={(e) => e.preventDefault()}>
							Show grid
						</Menu.CheckboxItem>
						<Menu.RadioGroup label="Sort by" bind:value={menuSort}>
							<Menu.RadioItem value="name" onselect={(e) => e.preventDefault()}>
								Name
							</Menu.RadioItem>
							<Menu.RadioItem value="date" onselect={(e) => e.preventDefault()}>
								Date
							</Menu.RadioItem>
						</Menu.RadioGroup>
					</Menu.Group>
					<Menu.Item variant="destructive" shortcut="⌫" onselect={() => toaster.push('Deleted')}>
						<TrashIcon weight="bold" aria-hidden="true" />
						Delete
					</Menu.Item>
				</Menu.Content>
			</Menu.Root>
		{/snippet}

		{#snippet popovers()}
			<Popover labelledby="gallery-filters-title" placement="right-start" bind:open={filtersOpen}>
				{#snippet trigger(props)}
					<Button variant="outline" class="fit" {...props}>
						<FunnelIcon weight="bold" aria-hidden="true" />
						Filters
					</Button>
				{/snippet}
				<H3 id="gallery-filters-title">Filter results</H3>
				<Checkbox label="In stock only" />
				<Checkbox label="Free shipping" />
				<Button onclick={() => (filtersOpen = false)}>Apply</Button>
			</Popover>
		{/snippet}

		{#snippet tooltips()}
			<P>
				Built with
				<Tooltip placement="bottom" delay={300}>
					{#snippet trigger({ describedby })}
						<Link href="https://svelte.dev" aria-describedby={describedby}>Svelte</Link>
					{/snippet}
					<strong>Svelte</strong>
					: a compiler-based framework for building user interfaces.
				</Tooltip>
				and a handful of CSS variables.
			</P>
		{/snippet}

		{#snippet fields()}
			<Field label="Email" description="We never share it." error={fieldEmailError} required>
				{#snippet children(control)}
					<Input type="email" placeholder="you@example.com" bind:value={fieldEmail} {...control} />
				{/snippet}
			</Field>
		{/snippet}

		{#snippet forms()}
			<Form
				aria-label="Contact"
				bind:submitted={formSubmitted}
				novalidate
				onsubmit={(event) => event.preventDefault()}
			>
				<Field
					label="Name"
					description="As on your invoice."
					error={formNameError}
					reserve
					required
				>
					{#snippet children(control)}
						<Input placeholder="Ada Lovelace" bind:value={formName} {...control} />
					{/snippet}
				</Field>
				<Field
					label="Message"
					description="Tell us what you need."
					error={formMessageError}
					reserve
					required
				>
					{#snippet children(control)}
						<Textarea
							placeholder="How can we help?"
							rows={3}
							bind:value={formMessage}
							{...control}
						/>
					{/snippet}
				</Field>
				<Button type="submit">Send message</Button>
			</Form>
		{/snippet}

		{#snippet inputs()}
			<Input
				id="gallery-url"
				bind:value={url}
				label="Target URL"
				placeholder="https://svelte.dev"
			/>
		{/snippet}

		{#snippet inputNumbers()}
			<InputNumber
				id="gallery-price"
				bind:value={price}
				label="Price"
				suffix="€"
				min={0}
				step={0.01}
			/>
		{/snippet}

		{#snippet inputFiles()}
			<InputFile id="gallery-compact" label="Avatar" variant="compact" accept="image/*" />
			<InputFile id="gallery-resume" label="Resume" accept=".pdf,.txt" />
			<InputFile id="gallery-attachments" label="Attachments" multiple maxFiles={5} />
		{/snippet}

		{#snippet links()}
			<P>
				Read the <Link href="#primary">primary link</Link> or the
				<Link variant="secondary" href="#secondary">secondary link</Link> inside a sentence.
			</P>
		{/snippet}

		{#snippet shells()}
			<div class="layout-frame shell-frame">
				<Shell.Root>
					<Rail.Root bind:value={shellSection} label="Shell sections">
						<Rail.Header><Sidebar.Toggle /></Rail.Header>
						<Rail.Item value="inbox" label="Inbox">
							<TrayIcon weight="bold" aria-hidden="true" />
						</Rail.Item>
						<Rail.Item value="projects" label="Projects">
							<FolderIcon weight="bold" aria-hidden="true" />
						</Rail.Item>
					</Rail.Root>
					<Sidebar.Root label="Shell navigation">
						<Sidebar.Content>
							<Sidebar.Section value="inbox">
								<List.Root variant="secondary">
									<List.Item href="#all" active>All mail</List.Item>
									<List.Item href="#sent">Sent</List.Item>
								</List.Root>
							</Sidebar.Section>
							<Sidebar.Section value="projects">
								<List.Root variant="secondary">
									<List.Item href="#roadmap">Roadmap</List.Item>
									<List.Item href="#backlog">Backlog</List.Item>
								</List.Root>
							</Sidebar.Section>
						</Sidebar.Content>
					</Sidebar.Root>
					<Shell.Main>
						<div class="layout-page">
							<Notice>Rail, sidebar and main, placed by Shell.Root.</Notice>
						</div>
					</Shell.Main>
				</Shell.Root>
			</div>
		{/snippet}

		{#snippet rails()}
			<div class="layout-frame">
				<Shell.Root>
					<Rail.Root bind:value={layoutSection} label="Gallery sections">
						<Rail.Group label="Mail">
							<Rail.Item value="inbox" label="Inbox">
								<TrayIcon weight="bold" aria-hidden="true" />
							</Rail.Item>
							<Rail.Item value="sent" label="Sent">
								<PaperPlaneIcon weight="bold" aria-hidden="true" />
							</Rail.Item>
						</Rail.Group>
						<Rail.Group label="Workspace">
							<Rail.Item value="projects" label="Projects">
								<FolderIcon weight="bold" aria-hidden="true" />
							</Rail.Item>
							<Rail.Item value="team" label="Team">
								<UsersIcon weight="bold" aria-hidden="true" />
							</Rail.Item>
							<Rail.Item value="reports" label="Reports">
								<ChartBarIcon weight="bold" aria-hidden="true" />
							</Rail.Item>
						</Rail.Group>
						<Rail.Footer>
							<Rail.Item href="#settings" label="Settings">
								<GearIcon weight="bold" aria-hidden="true" />
							</Rail.Item>
						</Rail.Footer>
					</Rail.Root>
					<div class="layout-page layout-side">
						<Notice>Current section: {layoutSection}</Notice>
					</div>
				</Shell.Root>
			</div>
		{/snippet}

		{#snippet sidebars()}
			<div class="layout-frame sidebar-frame">
				<Shell.Root>
					<Sidebar.Root label="Gallery navigation">
						<Sidebar.Header>
							<Input type="search" aria-label="Search the gallery" placeholder="Search">
								{#snippet icon()}
									<MagnifyingGlassIcon weight="bold" />
								{/snippet}
							</Input>
						</Sidebar.Header>
						<Sidebar.Content>
							<Sidebar.Group title="Workspace">
								<List.Root variant="secondary">
									<List.Item href="#dashboard" active>Dashboard</List.Item>
									<List.Item href="#reports">Reports</List.Item>
								</List.Root>
							</Sidebar.Group>
						</Sidebar.Content>
					</Sidebar.Root>
					<div class="layout-page layout-side">
						<Notice>Search, groups and a footer.</Notice>
					</div>
				</Shell.Root>
			</div>
		{/snippet}

		{#snippet lists()}
			<List.Root>
				{#each ['All items', 'Projects', 'Archive'] as item (item)}
					<List.Item
						active={listActive === item}
						onclick={() => {
							listActive = item;
							toaster.push(`${item} selected`);
						}}
					>
						{item}
					</List.Item>
				{/each}
			</List.Root>
		{/snippet}

		{#snippet virtualLists()}
			<div class="virtual-frame">
				<VirtualList label="Rows" viewportHeight="16rem" items={virtualRows} estimate="3rem">
					{#snippet item(row)}
						<List.Item>{row}</List.Item>
					{/snippet}
				</VirtualList>
			</div>
		{/snippet}

		{#snippet virtualGrids()}
			<div class="virtual-frame">
				<VirtualGrid
					label="Cells"
					viewportHeight="16rem"
					items={virtualRows}
					columns={2}
					size={(_, width, index) => width * (index % 2 ? 0.4 : 0.7)}
				>
					{#snippet item(row)}
						<div class="virtual-cell">{row}</div>
					{/snippet}
				</VirtualGrid>
			</div>
		{/snippet}

		{#snippet tables()}
			<Table.Root regionLabel="Team hours">
				<Table.Caption>Hours logged this week</Table.Caption>
				<Table.Header>
					<Table.Row>
						<Table.Head
							sort={tableSort}
							onsort={() => (tableSort = tableSort === 'ascending' ? 'descending' : 'ascending')}
						>
							Name
						</Table.Head>
						<Table.Head>Status</Table.Head>
						<Table.Head align="end">Hours</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each tableRows as row (row.name)}
						<Table.Row selected={row.name === 'Ada Lovelace'}>
							<Table.Cell>{row.name}</Table.Cell>
							<Table.Cell><Badge variant={row.variant}>{row.status}</Badge></Table.Cell>
							<Table.Cell align="end">{row.hours}</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
				<Table.Footer>
					<Table.Row>
						<Table.Cell colspan={2}>Total</Table.Cell>
						<Table.Cell align="end">
							{tableRows.reduce((sum, row) => sum + row.hours, 0)}
						</Table.Cell>
					</Table.Row>
				</Table.Footer>
			</Table.Root>
		{/snippet}

		{#snippet videos()}
			<Video src={sampleVideo} muted aria-label="Sample clip" />
		{/snippet}

		{#snippet avatars()}
			<div class="row">
				<Avatar name="Ada Lovelace" size="sm" />
				<Avatar name="Ada Lovelace" />
				<Avatar name="Grace Hopper" size="lg" />
			</div>
		{/snippet}

		{#snippet badges()}
			<div class="row">
				<Badge>Primary</Badge>
				<Badge variant="secondary">Secondary</Badge>
				<Badge variant="outline">Outline</Badge>
				<Badge variant="destructive">Destructive</Badge>
				<Badge fill="#22c55e">Custom</Badge>
			</div>
		{/snippet}

		{#snippet kbds()}
			<div class="col">
				<span>Search with <Kbd>⌘</Kbd> + <Kbd>K</Kbd></span>
				<span>Save with <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd></span>
				<span>Plain hint: <Kbd variant="plain">⇧⌘Z</Kbd></span>
			</div>
		{/snippet}

		{#snippet separators()}
			<div class="col">
				<div>
					<Label>Brutal Diamond</Label>
					<Caption>A neo-brutalist Svelte component library.</Caption>
				</div>
				<Separator />
				<nav class="row separated" aria-label="Example links">
					<Link href="#docs">Docs</Link>
					<Separator orientation="vertical" decorative />
					<Link href="#components">Components</Link>
					<Separator orientation="vertical" decorative />
					<Link href="#themes">Themes</Link>
				</nav>
			</div>
		{/snippet}

		{#snippet progresses()}
			<div class="col">
				<Progress label="Upload" value={64} showValue />
				<Progress label="Syncing" />
			</div>
		{/snippet}

		{#snippet spinners()}
			<div class="row">
				<Spinner size="sm" />
				<Spinner />
				<Spinner size="lg" />
				<Spinner showLabel />
			</div>
		{/snippet}

		{#snippet skeletons()}
			<div class="col" aria-busy="true">
				<Skeleton width="40%" />
				<Skeleton lines={3} />
				<div class="row">
					<Button {@attach skeleton(true)}>Save changes</Button>
				</div>
			</div>
		{/snippet}

		{#snippet notices()}
			<div class="col">
				<Notice>No domains indexed.</Notice>
				<Notice variant="error">Failed to load sites</Notice>
			</div>
		{/snippet}

		{#snippet selects()}
			<div class="col">
				<Select.Root label="Produce" value="apple">
					<Select.Trigger />
					<Select.Content>
						<Select.Group label="Vegetables">
							<Select.Item value="carrot">Carrot</Select.Item>
							<Select.Item value="leek">Leek</Select.Item>
						</Select.Group>
						<Select.Group label="Fruits">
							<Select.Item value="apple">Apple</Select.Item>
							<Select.Item value="pear">Pear</Select.Item>
						</Select.Group>
					</Select.Content>
				</Select.Root>
			</div>
		{/snippet}

		{#snippet comboboxes()}
			<div class="col">
				<Combobox.Root label="Country">
					<Combobox.Input placeholder="Type a country" />
					<Combobox.Content messages={{ empty: 'No country found' }}>
						<Combobox.Item value="fr">France</Combobox.Item>
						<Combobox.Item value="be">Belgium</Combobox.Item>
						<Combobox.Item value="ch">Switzerland</Combobox.Item>
					</Combobox.Content>
				</Combobox.Root>
			</div>
		{/snippet}

		{#snippet checkboxes()}
			<div class="col">
				<Checkbox
					label="All channels"
					checked={allChannels}
					indeterminate={someChannels}
					onchange={toggleChannels}
				/>
				<Checkbox label="Email" bind:checked={channels.email} />
				<Checkbox label="SMS" bind:checked={channels.sms} />
				<Checkbox label="Push" bind:checked={channels.push} />
			</div>
		{/snippet}

		{#snippet radios()}
			<Radio.Root label="Plan" name="gallery-plan" bind:value={plan}>
				<Radio.Item value="free" label="Free" />
				<Radio.Item value="pro" label="Pro" />
				<Radio.Item value="team" label="Team" disabled />
			</Radio.Root>
		{/snippet}

		{#snippet sliders()}
			<Slider label="Volume" showValue bind:value={volume} />
		{/snippet}

		{#snippet switches()}
			<div class="col">
				<Switch label="Notifications" bind:checked={notifications} />
				<Switch label="Dark mode" />
			</div>
		{/snippet}

		{#snippet textareas()}
			<Textarea
				id="gallery-notes"
				bind:value={notes}
				label="Notes"
				rows={4}
				placeholder="One URL per line"
			/>
		{/snippet}

		{#snippet accordions()}
			<Accordion.Root multiple>
				{#each steps as step (step.title)}
					<Accordion.Item title={step.title} open={step.open}>
						{#snippet aside()}
							<Badge variant={step.variant}>{step.status}</Badge>
						{/snippet}
						<Caption>{step.duration}</Caption>
						<P>{step.log}</P>
					</Accordion.Item>
				{/each}
			</Accordion.Root>
		{/snippet}

		{#snippet drawers()}
			<div class="drawer-stage">
				<div class="drawer-page">
					<H3>Build #4821</H3>
					<P>12 steps, 2 failed. Open the drawer to filter them.</P>
				</div>
				<Drawer.Root open>
					<Drawer.Trigger>Filters</Drawer.Trigger>
					<Drawer.Content>
						<div class="col">
							<Checkbox label="Failed steps only" />
							<Checkbox label="Hide skipped" />
							<Checkbox label="Show durations" checked />
							<Button variant="outline">Reset</Button>
						</div>
					</Drawer.Content>
				</Drawer.Root>
			</div>
		{/snippet}

		{#snippet sheets()}
			<div class="sheet-stage">
				<Button onclick={() => (sheetOpen = true)}>Open sheet</Button>
				<Sheet label="Example sheet" bind:open={sheetOpen}>
					<div class="col sheet-body">
						<H3>Hello</H3>
						<P>Press Escape or click the backdrop to dismiss.</P>
						<Button onclick={() => (sheetOpen = false)}>Close</Button>
					</div>
				</Sheet>
			</div>
		{/snippet}

		{#snippet navbars()}
			<div class="layout-frame navbar-frame">
				<Navbar.Root label="Gallery" bind:value={navSection}>
					<Navbar.Item href="#gallery" value="home">
						{#snippet icon()}<HouseIcon />{/snippet}
						Home
					</Navbar.Item>
					<Navbar.Item href="#gallery" value="search">
						{#snippet icon()}<MagnifyingGlassIcon />{/snippet}
						Search
					</Navbar.Item>
					<Navbar.Item href="#gallery" value="inbox" disabled>
						{#snippet icon()}<ChatCircleIcon />{/snippet}
						Inbox
					</Navbar.Item>
				</Navbar.Root>
			</div>
		{/snippet}

		{#snippet paginations()}
			<div class="centered">
				<Pagination bind:page={currentPage} pageCount={20} />
			</div>
		{/snippet}

		{#snippet tabsDemo()}
			<Tabs.Root bind:value={tab}>
				<Tabs.List aria-label="Project sections">
					<Tabs.Tab value="overview">Overview</Tabs.Tab>
					<Tabs.Tab value="activity">Activity</Tabs.Tab>
					<Tabs.Tab value="settings">Settings</Tabs.Tab>
				</Tabs.List>
				<Tabs.Panel value="overview">
					<Card.Root class="tabs-demo-panel">
						<Card.Content>
							<div class="col">
								<H3>Overview</H3>
								<P>A summary of the project: owner, status and last deployment.</P>
							</div>
						</Card.Content>
					</Card.Root>
				</Tabs.Panel>
				<Tabs.Panel value="activity">
					<Card.Root class="tabs-demo-panel">
						<Card.Content>
							<div class="col">
								<H3>Activity</H3>
								<List.Root>
									<List.Item badge="NEW" description="2 minutes ago">
										Deployment succeeded
									</List.Item>
									<List.Item description="1 hour ago">Comment added</List.Item>
								</List.Root>
							</div>
						</Card.Content>
					</Card.Root>
				</Tabs.Panel>
				<Tabs.Panel value="settings">
					<Card.Root class="tabs-demo-panel">
						<Card.Content>
							<div class="col">
								<H3>Settings</H3>
								<Notice>Changes apply to every environment.</Notice>
							</div>
						</Card.Content>
					</Card.Root>
				</Tabs.Panel>
			</Tabs.Root>
		{/snippet}

		{#snippet toasts()}
			<div class="row">
				<Button onclick={() => toaster.push('Changes saved')}>Info</Button>
				<Button
					variant="destructive"
					onclick={() => toaster.push('Failed to save', { variant: 'error' })}
				>
					Error
				</Button>
			</div>
		{/snippet}

		{#snippet typography()}
			<div class="col">
				<H1>Heading 1</H1>
				<H2>Heading 2</H2>
				<H3>Heading 3</H3>
				<Label>Label</Label>
				<Caption>Caption</Caption>
				<P>Body copy.</P>
			</div>
		{/snippet}

		<div class="grid">
			{@render showcase('Accordion', 'Primitives/Accordion', accordions)}
			{@render showcase('Avatar', 'Primitives/Avatar', avatars)}
			{@render showcase('Badge', 'Primitives/Badge', badges)}
			{@render showcase('Button', 'Primitives/Button', buttons)}
			{@render showcase('Card', 'Primitives/Card', cards)}
			{@render showcase('Confirmation', 'Primitives/Confirmation', confirmations)}
			{@render showcase('Dialog', 'Primitives/Dialog', dialogs)}
			{@render showcase('Drawer', 'Primitives/Drawer', drawers)}
			{@render showcase('Form/Checkbox', 'Primitives/Form/Checkbox', checkboxes)}
			{@render showcase('Form/Combobox', 'Primitives/Form/Combobox', comboboxes)}
			{@render showcase('Form/Field', 'Primitives/Form/Field', fields)}
			{@render showcase('Form/Form', 'Primitives/Form/Form', forms)}
			{@render showcase('Form/Input', 'Primitives/Form/Input', inputs)}
			{@render showcase('Form/InputFile', 'Primitives/Form/InputFile', inputFiles)}
			{@render showcase('Form/InputNumber', 'Primitives/Form/InputNumber', inputNumbers)}
			{@render showcase('Form/Radio', 'Primitives/Form/Radio', radios)}
			{@render showcase('Form/Select', 'Primitives/Form/Select', selects)}
			{@render showcase('Form/Slider', 'Primitives/Form/Slider', sliders)}
			{@render showcase('Form/Switch', 'Primitives/Form/Switch', switches)}
			{@render showcase('Form/Textarea', 'Primitives/Form/Textarea', textareas)}
			{@render showcase('Kbd', 'Primitives/Kbd', kbds)}
			{@render showcase('Layout/Navbar', 'Primitives/Layout/Navbar', navbars)}
			{@render showcase('Layout/Rail', 'Primitives/Layout/Rail', rails)}
			{@render showcase('Layout/Shell', 'Primitives/Layout/Shell', shells)}
			{@render showcase('Layout/Sidebar', 'Primitives/Layout/Sidebar', sidebars)}
			{@render showcase('List', 'Primitives/List', lists)}
			{@render showcase('Menu', 'Primitives/Menu', menus)}
			{@render showcase('Notice', 'Primitives/Notice', notices)}
			{@render showcase('Pagination', 'Primitives/Pagination', paginations)}
			{@render showcase('Popover', 'Primitives/Popover', popovers)}
			{@render showcase('Progress', 'Primitives/Progress', progresses)}
			{@render showcase('Separator', 'Primitives/Separator', separators)}
			{@render showcase('Sheet', 'Primitives/Sheet', sheets)}
			{@render showcase('Skeleton', 'Primitives/Skeleton', skeletons)}
			{@render showcase('Spinner', 'Primitives/Spinner', spinners)}
			{@render showcase('Table', 'Primitives/Table', tables)}
			{@render showcase('Tabs', 'Primitives/Tabs', tabsDemo)}
			{@render showcase('Toast', 'Primitives/Toast', toasts)}
			{@render showcase('Tooltip', 'Primitives/Tooltip', tooltips)}
			{@render showcase('Typography/Link', 'Primitives/Typography/Link', links)}
			{@render showcase('Typography/Text', 'Primitives/Typography/Text', typography)}
			{@render showcase('Video', 'Primitives/Video', videos)}
			{@render showcase('VirtualGrid', 'Primitives/VirtualGrid', virtualGrids)}
			{@render showcase('VirtualList', 'Primitives/VirtualList', virtualLists)}
		</div>

		<Toaster />
	{/snippet}
</Story>

<style>
	@layer bd.components {
		.virtual-cell {
			block-size: 100%;
			padding: var(--gap-md);
			border: var(--border-thin);
			box-sizing: border-box;
		}
		.virtual-frame {
			position: relative;
			inline-size: 100%;
			border: var(--border-sm);
			overflow: clip;
		}
		.grid {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(var(--width-card), 1fr));
			grid-auto-rows: 1fr;
			gap: var(--gap-lg);
			padding: var(--space-9);
			box-sizing: border-box;
			min-height: 100vh;
		}
		.showcase {
			display: flex;
			flex-direction: column;
		}
		.showcase-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: var(--space-4);
		}
		.cell {
			flex: 1;
			padding: var(--space-8);
			border: var(--border-dashed);
			min-height: var(--card-media-height);
		}
		.row,
		.col {
			display: flex;
			gap: var(--gap-md);
		}
		.row {
			flex-wrap: wrap;
			align-items: flex-start;
		}
		.col {
			flex-direction: column;
		}
		.drawer-stage {
			position: relative;
			block-size: 16em;
			border: var(--border-sm);
			overflow: clip;
			transform: translate(0);
		}
		.sheet-stage {
			position: relative;
			display: flex;
			align-items: center;
			justify-content: center;
			block-size: 16em;
			border: var(--border-sm);
			overflow: clip;
		}
		.sheet-body {
			padding: var(--layout-padding);
		}
		.drawer-page {
			display: grid;
			gap: var(--layout-gap);
			padding: var(--layout-padding);
		}
		.centered {
			display: flex;
			justify-content: center;
		}
		.separated {
			align-items: center;
		}
		.layout-frame {
			--width-sidebar: 8rem;

			height: 16rem;
			border: var(--border-sm);
		}
		.navbar-frame {
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
		}
		.shell-frame {
			--width-sidebar: 9rem;
		}
		.sidebar-frame {
			--width-sidebar: 12rem;
		}
		.layout-side {
			grid-column: 3;
		}
		.layout-page {
			padding: var(--layout-padding);
		}
		.grid :global(.fit) {
			width: fit-content;
		}
		.grid :global(.tabs-demo-panel) {
			min-height: 15rem;
		}
	}
</style>
