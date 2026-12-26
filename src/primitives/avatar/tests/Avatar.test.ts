import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Avatar from '#lib/primitives/avatar/Avatar.svelte';

const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

describe('Avatar', () => {
	it('is named after the name', async () => {
		render(Avatar, { name: 'Ada Lovelace' });

		await expect.element(page.getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
	});

	it('prefers alt over the name as its accessible name', async () => {
		render(Avatar, { name: 'Acme', alt: 'Acme logo' });

		await expect.element(page.getByRole('img', { name: 'Acme logo' })).toBeVisible();
	});

	it('shows the initials when there is no picture', async () => {
		render(Avatar, { name: 'Ada Lovelace', 'data-testid': 'avatar' });

		await expect.element(page.getByTestId('avatar')).toHaveTextContent('AL');
	});

	it('shows a question mark without a name or a picture, and hides from assistive technology', async () => {
		render(Avatar, { 'data-testid': 'avatar' });

		const avatar = page.getByTestId('avatar');
		await expect.element(avatar).toHaveTextContent('?');
		await expect.element(avatar).toHaveAttribute('aria-hidden', 'true');
		expect(page.getByRole('img').elements()).toHaveLength(0);
	});

	it('shows the picture instead of the initials', async () => {
		render(Avatar, { name: 'Ada Lovelace', src: pixel, 'data-testid': 'avatar' });

		const avatar = page.getByTestId('avatar');
		await expect.element(avatar).not.toHaveTextContent('AL');
		expect(avatar.element().querySelector('img')).not.toBeNull();
	});

	it('falls back to the initials when the picture fails to load', async () => {
		render(Avatar, {
			name: 'Ada Lovelace',
			src: 'data:image/png;base64,broken',
			'data-testid': 'avatar'
		});

		const avatar = page.getByTestId('avatar');
		await expect.element(avatar).toHaveTextContent('AL');
		expect(avatar.element().querySelector('img')).toBeNull();
	});

	it('is medium by default', async () => {
		render(Avatar, { name: 'Ada', 'data-testid': 'avatar' });

		await expect.element(page.getByTestId('avatar')).toHaveClass('md');
	});

	it('is a square box, bigger for each size', async () => {
		const sizes: number[] = [];
		for (const size of ['sm', 'md', 'lg'] as const) {
			const { unmount } = await render(Avatar, { name: 'Ada', size, 'data-testid': 'avatar' });
			const box = page.getByTestId('avatar').element().getBoundingClientRect();
			expect(box.width).toBe(box.height);
			sizes.push(box.width);
			unmount();
		}

		expect(sizes[0]).toBeLessThan(sizes[1]);
		expect(sizes[1]).toBeLessThan(sizes[2]);
	});

	it('merges a custom class', async () => {
		render(Avatar, { name: 'Acme', class: 'extra', 'data-testid': 'avatar' });

		await expect.element(page.getByTestId('avatar')).toHaveClass('extra', 'avatar');
	});

	it('follows the theme radius', async () => {
		render(Avatar, { name: 'Ada', style: '--radius: 7px', 'data-testid': 'avatar' });

		expect(getComputedStyle(page.getByTestId('avatar').element()).borderTopLeftRadius).toBe('7px');
	});
});

describe('Avatar picture border', () => {
	it('draws the picture border token, and the plain border without a picture', async () => {
		render(Avatar, {
			name: 'Ada',
			src: pixel,
			style: '--avatar-border: 3px solid red; --avatar-image-border: 0px solid red',
			'data-testid': 'photo'
		});
		render(Avatar, {
			name: 'Ada',
			style: '--avatar-border: 3px solid red; --avatar-image-border: 0px solid red',
			'data-testid': 'initials'
		});

		expect(getComputedStyle(page.getByTestId('photo').element()).borderTopWidth).toBe('0px');
		expect(getComputedStyle(page.getByTestId('initials').element()).borderTopWidth).toBe('3px');
	});
});
