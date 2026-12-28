<script lang="ts">
	import { Label, Caption, Link } from '#lib/primitives';
	import AccordionShowcase from '#lib/primitives/accordion/stories/AccordionShowcase.svelte';
	import AvatarShowcase from '#lib/primitives/avatar/stories/AvatarShowcase.svelte';
	import BadgeShowcase from '#lib/primitives/badge/stories/BadgeShowcase.svelte';
	import ButtonShowcase from '#lib/primitives/button/stories/ButtonShowcase.svelte';
	import CardShowcase from '#lib/primitives/card/stories/CardShowcase.svelte';
	import ConfirmationShowcase from '#lib/primitives/confirmation/stories/ConfirmationShowcase.svelte';
	import DialogShowcase from '#lib/primitives/dialog/stories/DialogShowcase.svelte';
	import DrawerShowcase from '#lib/primitives/drawer/stories/DrawerShowcase.svelte';
	import CheckboxShowcase from '#lib/primitives/form/checkbox/stories/CheckboxShowcase.svelte';
	import ComboboxShowcase from '#lib/primitives/form/combobox/stories/ComboboxShowcase.svelte';
	import FieldShowcase from '#lib/primitives/form/field/stories/FieldShowcase.svelte';
	import FormShowcase from '#lib/primitives/form/form/stories/FormShowcase.svelte';
	import InputShowcase from '#lib/primitives/form/input/stories/InputShowcase.svelte';
	import InputFileShowcase from '#lib/primitives/form/input-file/stories/InputFileShowcase.svelte';
	import InputNumberShowcase from '#lib/primitives/form/input-number/stories/InputNumberShowcase.svelte';
	import RadioShowcase from '#lib/primitives/form/radio/stories/RadioShowcase.svelte';
	import SelectShowcase from '#lib/primitives/form/select/stories/SelectShowcase.svelte';
	import SliderShowcase from '#lib/primitives/form/slider/stories/SliderShowcase.svelte';
	import SwitchShowcase from '#lib/primitives/form/switch/stories/SwitchShowcase.svelte';
	import TextareaShowcase from '#lib/primitives/form/textarea/stories/TextareaShowcase.svelte';
	import KbdShowcase from '#lib/primitives/kbd/stories/KbdShowcase.svelte';
	import ListShowcase from '#lib/primitives/list/stories/ListShowcase.svelte';
	import MenuShowcase from '#lib/primitives/menu/stories/MenuShowcase.svelte';
	import NavListShowcase from '#lib/primitives/nav-list/stories/NavListShowcase.svelte';
	import NoticeShowcase from '#lib/primitives/notice/stories/NoticeShowcase.svelte';
	import PaginationShowcase from '#lib/primitives/pagination/stories/PaginationShowcase.svelte';
	import PopoverShowcase from '#lib/primitives/popover/stories/PopoverShowcase.svelte';
	import ProgressShowcase from '#lib/primitives/progress/stories/ProgressShowcase.svelte';
	import SeparatorShowcase from '#lib/primitives/separator/stories/SeparatorShowcase.svelte';
	import SheetShowcase from '#lib/primitives/sheet/stories/SheetShowcase.svelte';
	import SkeletonShowcase from '#lib/primitives/skeleton/stories/SkeletonShowcase.svelte';
	import SpinnerShowcase from '#lib/primitives/spinner/stories/SpinnerShowcase.svelte';
	import TableShowcase from '#lib/primitives/table/stories/TableShowcase.svelte';
	import TabsShowcase from '#lib/primitives/tabs/stories/TabsShowcase.svelte';
	import ToastShowcase from '#lib/primitives/toast/stories/ToastShowcase.svelte';
	import TooltipShowcase from '#lib/primitives/tooltip/stories/TooltipShowcase.svelte';
	import LinkShowcase from '#lib/primitives/typography/link/stories/LinkShowcase.svelte';
	import TypographyShowcase from '#lib/primitives/typography/stories/TypographyShowcase.svelte';
	import VideoShowcase from '#lib/primitives/video/stories/VideoShowcase.svelte';
	import VirtualGridShowcase from '#lib/primitives/virtual-grid/stories/VirtualGridShowcase.svelte';
	import VirtualListShowcase from '#lib/primitives/virtual-list/stories/VirtualListShowcase.svelte';
	import type { Component } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import {
		isDensity,
		isMode,
		isTheme,
		setDensity,
		setMode,
		setTheme
	} from '#lib/styles/theming/theme';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

	/** Toolbar settings of Storybook, passed on to the framed stories. */
	let { globals = {} }: { globals?: Record<string, unknown> } = $props();

	/**
	 * Keeps a framed showcase story on the toolbar settings. A loaded frame has them applied to its
	 * page, so it keeps its state; until then they are part of its URL.
	 *
	 * @param title - Storybook title of the component, such as `Primitives/Layout/Shell`.
	 */
	function showStory(title: string): Attachment<HTMLIFrameElement> {
		return (frame) => {
			const { theme, mode, density, direction } = globals;
			const page = frame.contentDocument;

			if (page?.URL.includes('iframe.html')) {
				const root = page.documentElement;
				if (isTheme(theme)) setTheme(theme, root).catch(console.error);
				setMode(isMode(mode) ? mode : null, root).catch(console.error);
				if (isDensity(density)) setDensity(density, root);
				root.dir = direction === 'rtl' ? 'rtl' : 'ltr';
				return;
			}

			const id = `${title.toLowerCase().replaceAll('/', '-')}--showcase`;
			const query = Object.entries({ theme, mode, density, direction })
				.filter(([, value]) => value)
				.map((entry) => entry.join(':'))
				.join(';');
			frame.src = `iframe.html?id=${id}&viewMode=story&globals=${query}`;
		};
	}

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

{#snippet showcase(
	name: string,
	title: string,
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	Showcase?: Component<any>,
	fill = false,
	props: Record<string, unknown> = {}
)}
	<section class={['showcase', { fill, page: !Showcase }]}>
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
		<div class="cell">
			{#if Showcase}
				<Showcase {...props} />
			{:else}
				<iframe {@attach showStory(title)} title="{name} showcase" loading="lazy"></iframe>
			{/if}
		</div>
	</section>
{/snippet}

<div class="grid">
	{@render showcase('Accordion', 'Primitives/Accordion', AccordionShowcase)}
	{@render showcase('Avatar', 'Primitives/Avatar', AvatarShowcase)}
	{@render showcase('Badge', 'Primitives/Badge', BadgeShowcase)}
	{@render showcase('Button', 'Primitives/Button', ButtonShowcase)}
	{@render showcase('Card', 'Primitives/Card', CardShowcase)}
	{@render showcase('Confirmation', 'Primitives/Confirmation', ConfirmationShowcase, false, {
		onconfirm: () => {}
	})}
	{@render showcase('Dialog', 'Primitives/Dialog', DialogShowcase)}
	{@render showcase('Drawer', 'Primitives/Drawer', DrawerShowcase)}
	{@render showcase('Form/Checkbox', 'Primitives/Form/Checkbox', CheckboxShowcase)}
	{@render showcase('Form/Combobox', 'Primitives/Form/Combobox', ComboboxShowcase)}
	{@render showcase('Form/Field', 'Primitives/Form/Field', FieldShowcase)}
	{@render showcase('Form/Form', 'Primitives/Form/Form', FormShowcase)}
	{@render showcase('Form/Input', 'Primitives/Form/Input', InputShowcase)}
	{@render showcase('Form/InputFile', 'Primitives/Form/InputFile', InputFileShowcase)}
	{@render showcase('Form/InputNumber', 'Primitives/Form/InputNumber', InputNumberShowcase)}
	{@render showcase('Form/Radio', 'Primitives/Form/Radio', RadioShowcase)}
	{@render showcase('Form/Select', 'Primitives/Form/Select', SelectShowcase)}
	{@render showcase('Form/Slider', 'Primitives/Form/Slider', SliderShowcase)}
	{@render showcase('Form/Switch', 'Primitives/Form/Switch', SwitchShowcase)}
	{@render showcase('Form/Textarea', 'Primitives/Form/Textarea', TextareaShowcase)}
	{@render showcase('Kbd', 'Primitives/Kbd', KbdShowcase)}
	{@render showcase('Layout/Navbar', 'Primitives/Layout/Navbar')}
	{@render showcase('Layout/Rail', 'Primitives/Layout/Rail')}
	{@render showcase('Layout/Shell', 'Primitives/Layout/Shell')}
	{@render showcase('Layout/Sidebar', 'Primitives/Layout/Sidebar')}
	{@render showcase('List', 'Primitives/List', ListShowcase)}
	{@render showcase('Menu', 'Primitives/Menu', MenuShowcase)}
	{@render showcase('NavList', 'Primitives/NavList', NavListShowcase)}
	{@render showcase('Notice', 'Primitives/Notice', NoticeShowcase)}
	{@render showcase('Pagination', 'Primitives/Pagination', PaginationShowcase)}
	{@render showcase('Popover', 'Primitives/Popover', PopoverShowcase)}
	{@render showcase('Progress', 'Primitives/Progress', ProgressShowcase)}
	{@render showcase('Separator', 'Primitives/Separator', SeparatorShowcase)}
	{@render showcase('Sheet', 'Primitives/Sheet', SheetShowcase)}
	{@render showcase('Skeleton', 'Primitives/Skeleton', SkeletonShowcase)}
	{@render showcase('Spinner', 'Primitives/Spinner', SpinnerShowcase)}
	{@render showcase('Table', 'Primitives/Table', TableShowcase)}
	{@render showcase('Tabs', 'Primitives/Tabs', TabsShowcase)}
	{@render showcase('Toast', 'Primitives/Toast', ToastShowcase)}
	{@render showcase('Tooltip', 'Primitives/Tooltip', TooltipShowcase)}
	{@render showcase('Typography/Link', 'Primitives/Typography/Link', LinkShowcase)}
	{@render showcase('Typography/Text', 'Primitives/Typography/Text', TypographyShowcase)}
	{@render showcase('Video', 'Primitives/Video', VideoShowcase)}
	{@render showcase('VirtualGrid', 'Primitives/VirtualGrid', VirtualGridShowcase, true)}
	{@render showcase('VirtualList', 'Primitives/VirtualList', VirtualListShowcase)}
</div>

<style>
	@layer bd.components {
		.grid {
			display: grid;
			grid-template-columns: repeat(
				auto-fill,
				minmax(min(calc(var(--width-card) * 1.5), 100%), 1fr)
			);
			grid-auto-rows: 1fr;
			gap: var(--gap-lg);
			padding: var(--space-9);
			box-sizing: border-box;
			min-height: 100vh;
		}
		.showcase {
			display: flex;
			flex-direction: column;
			min-inline-size: 0;
		}
		.showcase-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: var(--space-4);
		}
		.cell {
			flex: 1;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			place-content: center;
			justify-items: center;
			padding: var(--space-8);
			border: var(--border-dashed);
		}
		.cell > :global(*) {
			max-width: 100%;
		}
		.page > .cell {
			grid-template-rows: minmax(0, 1fr);
			place-content: stretch;
			justify-items: stretch;
			padding: 0;
			min-block-size: calc(var(--width-card) * 1.5);
		}
		iframe {
			inline-size: 100%;
			block-size: 100%;
			border: 0;
		}
		.fill > .cell {
			--virtual-grid-story-height: 100cqb;
			--virtual-grid-story-width: 100%;

			display: block;
			container-type: size;
			justify-items: stretch;
			padding: 0;
			overflow: clip;
			transform: translate(0);
		}
	}
</style>
