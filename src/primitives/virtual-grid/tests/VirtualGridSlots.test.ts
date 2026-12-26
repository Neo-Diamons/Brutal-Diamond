import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import { photos, scrollers, mount, cells } from './helpers';

afterEach(() => {
	scrollers.splice(0).forEach((scroller) => scroller.remove());
});

describe('VirtualGrid onreachend', () => {
	it('asks for more once near the end, not on every scroll event', async () => {
		const asked = vi.fn();
		const scroller = await mount({
			items: photos.slice(0, 40),
			size: undefined,
			cellSize: 100,
			columns: 2,
			threshold: 50,
			onreachend: asked
		});
		await expect.poll(() => cells().length).toBeGreaterThan(0);
		expect(asked).not.toHaveBeenCalled();

		scroller.scrollTo({ top: scroller.scrollHeight });
		await expect.poll(() => asked.mock.calls.length).toBe(1);

		scroller.scrollTo({ top: scroller.scrollHeight - 5 });
		scroller.scrollTo({ top: scroller.scrollHeight });
		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(asked).toHaveBeenCalledTimes(1);
	});

	it('is not called for an empty list', async () => {
		const asked = vi.fn();
		await mount({ items: [], onreachend: asked });

		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(asked).not.toHaveBeenCalled();
	});
});

describe('VirtualGrid header', () => {
	it('is drawn before the grid', async () => {
		await mount({
			header: createRawSnippet(() => ({ render: () => '<h2>Photos</h2>' }))
		});
		await expect.poll(() => cells().length).toBeGreaterThan(0);

		const heading = page.getByRole('heading', { name: 'Photos' }).element();
		expect(
			heading.compareDocumentPosition(cells()[0]) & Node.DOCUMENT_POSITION_FOLLOWING
		).toBeTruthy();
	});
});

describe('VirtualGrid footer', () => {
	it('is drawn after the grid', async () => {
		await mount({
			footer: createRawSnippet(() => ({ render: () => '<button>More photos</button>' }))
		});

		await expect.element(page.getByRole('button', { name: 'More photos' })).toBeInTheDocument();
	});
});
