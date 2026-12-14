import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import Harness from '#lib/primitives/layout/LayoutHarness.test.svelte';
import RailFooter from '#lib/primitives/layout/rail/RailFooter.svelte';
import RailHeader from '#lib/primitives/layout/rail/RailHeader.svelte';
import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
import ShellMain from './ShellMain.svelte';
import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';
import SidebarSection from '#lib/primitives/layout/sidebar/SidebarSection.svelte';
import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
import SidebarToggle from '#lib/primitives/layout/sidebar/SidebarToggle.svelte';

describe('layout parts on the server', () => {
	it.each([
		['Rail.Root', RailRoot, { label: 'x' }],
		['Rail.Item', RailItem, { label: 'x' }],
		['Sidebar.Root', SidebarRoot, { label: 'x' }],
		['Sidebar.Section', SidebarSection, { value: 'x' }],
		['Sidebar.Toggle', SidebarToggle, {}],
		['Shell.Main', ShellMain, {}]
	] as const)('names the missing root when %s is rendered alone', (name, component, props) => {
		const result = render(component as never, { props: props as never });

		expect(() => result.body).toThrow(`${name} must be used inside Shell.Root`);
	});

	it.each([
		['Rail.Header', RailHeader],
		['Rail.Footer', RailFooter],
		['Sidebar.Content', SidebarContent]
	] as const)('renders %s without a root, as it needs no shared state', (_name, component) => {
		const result = render(component as never, { props: {} as never });

		expect(() => result.body).not.toThrow();
	});
});

describe('a whole layout on the server', () => {
	const { body } = render(Harness, { props: { railToggle: true } });

	it('renders the labelled landmarks', () => {
		expect(body).toContain('aria-label="Sections"');
		expect(body).toContain('aria-label="Navigation"');
		expect(body).toContain('<main');
	});

	it('renders only the section of the active rail item', () => {
		expect(body).toContain('All mail');
		expect(body).not.toContain('New project');
	});

	it('renders the toggle as expanded and the active rail item as current', () => {
		expect(body).toContain('aria-expanded="true"');
		expect(body).toMatch(
			/aria-label="Inbox"[^>]*aria-current="true"|aria-current="true"[^>]*aria-label="Inbox"/
		);
	});

	it('renders the sidebar open', () => {
		expect(body).toContain('data-state="open"');
		expect(body).not.toContain('inert');
	});
});
