import { describe, expect, it } from 'vitest';

import navbar from '#lib/primitives/layout/navbar/NavbarRoot.svelte?raw';
import rail from '#lib/primitives/layout/rail/RailRoot.svelte?raw';
import shell from '#lib/primitives/layout/shell/ShellRoot.svelte?raw';
import sidebar from '#lib/primitives/layout/sidebar/SidebarRoot.svelte?raw';
import tokens from '#lib/styles/tokens.css?raw';

describe('the narrow breakpoint of the layout', () => {
	it('is the token --layout-breakpoint, set once in tokens.css', () => {
		expect(tokens.match(/--layout-breakpoint:\s*40rem;/g)).toHaveLength(1);
	});

	it.each([
		['Shell.Root', shell],
		['Rail.Root', rail],
		['Sidebar.Root', sidebar],
		['Navbar.Root', navbar]
	])('is not written as a value in %s', (_name, source) => {
		expect(source).not.toMatch(/@container\s+bd-shell\s*\(/);
		expect(source).not.toMatch(/\b40\s*\*|<\s*40rem;|width\s*<\s*\d/);
	});

	it('is measured by the shell from the token, with no unit of its own', () => {
		expect(shell).toContain("trackNarrow('--layout-breakpoint'");
	});
});
