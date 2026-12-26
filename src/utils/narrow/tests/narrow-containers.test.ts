import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { Card } from '#lib/primitives/card';
import { Shell } from '#lib/primitives/layout';
import { Table } from '#lib/primitives/table';
import { Tabs } from '#lib/primitives/tabs';
import NarrowContainers from './harness/NarrowContainers.test.svelte';

const containers = ['Card', 'Table', 'Tabs', 'Shell'];

describe('narrow containers', () => {
	it.each([
		['10rem', 'narrow'],
		['80rem', 'wide']
	])('reports a %s wide container as %s', async (width, expected) => {
		await render(NarrowContainers, { width });

		for (const name of containers) {
			await expect
				.element(page.getByRole('status', { name, exact: true }))
				.toHaveTextContent(expected);
		}

		for (const name of ['Table argument', 'Tabs argument', 'Shell argument']) {
			await expect.element(page.getByRole('status', { name })).toHaveTextContent(expected);
		}
	});

	it.each([
		['Card', Card.Root],
		['Table', Table.Root],
		['Tabs', Tabs.Root],
		['Shell', Shell.Root]
	])('lets %s render with no content', async (_, Root) => {
		const screen = await render(Root as typeof Card.Root);

		expect(screen.container.firstElementChild).not.toBeNull();
	});
});
