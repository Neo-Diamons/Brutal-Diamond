import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import NavbarItem from '#lib/primitives/layout/navbar/NavbarItem.svelte';
import NavbarRoot from '#lib/primitives/layout/navbar/NavbarRoot.svelte';
import Combined from '#lib/primitives/layout/rail/tests/harness/RailCombined.test.svelte';
import RailFooter from '#lib/primitives/layout/rail/RailFooter.svelte';
import RailHeader from '#lib/primitives/layout/rail/RailHeader.svelte';
import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
import ShellMain from '#lib/primitives/layout/shell/ShellMain.svelte';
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
			/aria-label="Inbox"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*aria-label="Inbox"/
		);
	});

	it('renders the sidebar open', () => {
		expect(body).toContain('data-state="open"');
		expect(body).not.toContain('inert');
	});
});

describe('a rail item with a page and a section on the server', () => {
	const { body } = render(Combined, { props: {} });

	it('renders the current page and the expanded section', () => {
		expect(body).toMatch(/<a[^>]*aria-label="Dashboard"[^>]*>/);
		expect(body).toContain('aria-current="page"');
		expect(body).toContain('aria-expanded="true"');
	});

	it('renders only the section of the active item', () => {
		expect(body).toContain('Overview links');
		expect(body).not.toContain('Project links');
	});
});

describe('a closed layout on the server', () => {
	const { body } = render(Harness, { props: { open: false } });

	it('renders the sidebar closed and inert', () => {
		expect(body).toContain('data-state="closed"');
		expect(body).toContain('inert');
	});

	it('renders a toggle placed after the sidebar as collapsed', () => {
		expect(body).toContain('aria-expanded="false"');
	});
});

describe('a layout closed from its shell on the server', () => {
	const { body } = render(Harness, { props: { shellOpen: false, open: false, railToggle: true } });

	it('renders no rail item as pressed and the toggle in the rail as collapsed', () => {
		expect(body).not.toContain('aria-pressed="true"');
		expect(body).toMatch(
			/aria-label="Toggle navigation"[^>]*aria-expanded="false"|aria-expanded="false"[^>]*aria-label="Toggle navigation"/
		);
		expect(body).toContain('data-state="closed"');
	});
});

describe('navbar on the server', () => {
	it('names the missing navbar when Navbar.Item is rendered alone', () => {
		const result = render(NavbarItem as never, { props: { href: '#x' } as never });

		expect(() => result.body).toThrow('Navbar.Item must be used inside Navbar.Root');
	});

	it('renders Navbar.Root without a shell', () => {
		const result = render(NavbarRoot as never, { props: { label: 'Main' } as never });

		expect(() => result.body).not.toThrow();
		expect(result.body).toContain('aria-label="Main"');
	});

	it('renders the navbar inside the shell, flagged so the rail can give way to it', () => {
		const { body } = render(Harness, { props: { navbar: true } });

		expect(body).toContain('aria-label="Quick links"');
		expect(body).toMatch(/class="[^"]*navbar[^"]*shell[^"]*"/);
	});

	it('never renders the sidebar in a sheet on the server', () => {
		const { body } = render(Harness, { props: { navbar: true } });

		expect(body).not.toContain('role="dialog"');
		expect(body).toContain('aria-label="Navigation"');
	});

	it('renders a wide shell by default, since the server cannot measure it', () => {
		const { body } = render(Harness, { props: { navbar: true } });

		expect(body).not.toContain('data-narrow');
	});

	it('renders a narrow shell when told to start narrow', () => {
		const { body } = render(Harness, { props: { narrow: true } });

		expect(body).toContain('data-narrow');
	});

	it('leaves the main content of a narrow shell usable, as nothing could close the sidebar', () => {
		const { body } = render(Harness, { props: { navbar: true, narrow: true } });

		expect(body).not.toContain('inert');
	});

	it('renders the sidebar closed on a narrow shell that starts closed', () => {
		const { body } = render(Harness, { props: { narrow: true, open: false } });

		expect(body).toContain('data-narrow');
		expect(body).toContain('data-state="closed"');
	});

	it('never renders a sheet on the server, even when told to start narrow', () => {
		const { body } = render(Harness, { props: { navbar: true, narrow: true } });

		expect(body).not.toContain('role="dialog"');
		expect(body).toContain('aria-label="Quick links"');
	});

	it('renders a navbar outside a shell without the shell flag', () => {
		const result = render(NavbarRoot as never, { props: { label: 'Main' } as never });

		expect(result.body).not.toMatch(/class="[^"]*\bshell\b[^"]*"/);
	});
});
