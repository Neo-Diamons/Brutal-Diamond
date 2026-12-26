import { createRawSnippet } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { Confirmation } from '#lib/primitives/confirmation';
import { Input } from '#lib/primitives/form/input';
import { InputFile } from '#lib/primitives/form/input-file';
import { InputNumber } from '#lib/primitives/form/input-number';
import { Pagination } from '#lib/primitives/pagination';
import { Sheet } from '#lib/primitives/sheet';
import { Spinner } from '#lib/primitives/spinner';
import { Toast, Toaster } from '#lib/primitives/toast';
import { Video } from '#lib/primitives/video';

import { getMessages, resolveMessages, setMessages } from '#lib/utils/i18n/messages.svelte';
import MessagesHarness from './harness/Messages.test.svelte';

afterEach(() => setMessages({}));

const children = createRawSnippet(() => ({ render: () => '<p>Content</p>' }));

const button = (name: string) => page.getByRole('button', { name, exact: true });

describe('setMessages', () => {
	it('starts with no text replaced', () => {
		expect(getMessages()).toEqual({});
	});

	it('gives the instance texts priority and ignores undefined ones', () => {
		setMessages({ input: { showPassword: 'Voir' } });

		const defaults = { showPassword: 'Show password' };
		expect(resolveMessages('input', defaults)).toEqual({ showPassword: 'Voir' });
		expect(resolveMessages('input', defaults, { showPassword: 'Zeigen' })).toEqual({
			showPassword: 'Zeigen'
		});
		expect(resolveMessages('input', defaults, { showPassword: undefined })).toEqual({
			showPassword: 'Voir'
		});
	});

	it('updates components already on screen', async () => {
		await render(Spinner);

		setMessages({ spinner: { label: 'Chargement' } });

		await expect.element(page.getByRole('status', { name: 'Chargement' })).toBeInTheDocument();
	});

	it('translates an input, a spinner, a toast and a toaster', async () => {
		setMessages({
			input: { showPassword: 'Voir' },
			toast: { dismiss: 'Fermer' },
			toaster: { label: 'Alertes' }
		});

		await render(Input, { label: 'Secret', type: 'password', revealable: true });
		await render(Toast, { children, duration: 0 });
		await render(Toaster);

		await expect.element(button('Voir')).toBeVisible();
		await expect.element(button('Fermer')).toBeVisible();
		expect(document.querySelector('.toaster')?.getAttribute('aria-label')).toBe('Alertes');
	});

	it('translates a confirmation', async () => {
		setMessages({
			confirmation: {
				trigger: 'Supprimer',
				title: (name) => `Supprimer ${name} ?`,
				description: 'Action définitive.',
				confirm: 'Oui',
				cancel: 'Non'
			}
		});
		await render(Confirmation, { itemName: 'le fichier', onconfirm: () => {} });

		await button('Supprimer').click();

		await expect
			.element(page.getByRole('heading', { name: 'Supprimer le fichier ?' }))
			.toBeVisible();
		await expect.element(page.getByText('Action définitive.')).toBeVisible();
		await expect.element(button('Oui')).toBeVisible();
		await expect.element(button('Non')).toBeVisible();
	});

	it('translates a number field and its slider', async () => {
		setMessages({ inputNumber: { increase: 'Plus', decrease: 'Moins' } });
		await render(InputNumber, { label: 'Prix' });
		await render(InputNumber, {
			label: 'Volume',
			slider: true,
			messages: { showSlider: 'Curseur', sliderValue: (label) => `Valeur ${label}` }
		});

		await expect.element(button('Plus')).toBeVisible();
		await expect.element(button('Moins')).toBeVisible();
		await button('Curseur').click();
		await expect.element(page.getByRole('slider', { name: 'Valeur Volume' })).toBeVisible();
	});

	it('translates a pagination bar', async () => {
		setMessages({ pagination: { label: 'Pages', next: 'Suivante' } });

		await render(Pagination, {
			pageCount: 40,
			showFirstLast: true,
			messages: { page: (number) => `Feuille ${number}` }
		});

		await expect.element(page.getByRole('navigation', { name: 'Pages' })).toBeVisible();
		await expect.element(button('Suivante')).toBeVisible();
		await expect.element(button('Feuille 1')).toBeVisible();
	});

	it('translates the backdrop of a sheet', async () => {
		setMessages({ sheet: { close: (label) => `Fermer ${label}` } });

		await render(Sheet, { label: 'Filtres', open: true, children });

		expect(document.querySelector('.scrim')?.getAttribute('aria-label')).toBe('Fermer Filtres');
	});

	it('lets one sheet and one slider panel reword their own texts', async () => {
		await render(Sheet, {
			label: 'Filtres',
			open: true,
			children,
			messages: { close: (label) => `Quitter ${label}` }
		});

		expect(document.querySelector('.scrim')?.getAttribute('aria-label')).toBe('Quitter Filtres');

		await render(InputNumber, {
			label: 'Volume',
			slider: true,
			messages: { showSlider: 'Curseur', sliderPanel: (label) => `Réglage ${label}` }
		});
		document.querySelector<HTMLElement>('[aria-label="Curseur"]')!.click();

		await expect.poll(() => document.querySelector('[aria-label="Réglage Volume"]')).not.toBeNull();
	});

	it('translates the prompt of a file field', async () => {
		setMessages({ inputFile: { dropFiles: 'Déposez vos fichiers' } });

		await render(InputFile, { label: 'Pièces', multiple: true });
		await render(InputFile, {
			label: 'Photo',
			variant: 'compact',
			messages: { chooseFile: 'Choisir' }
		});

		await expect.element(page.getByText('Déposez vos fichiers')).toBeVisible();
		await expect.element(page.getByText('Choisir')).toBeVisible();
	});

	it('translates a video player and keeps the hiding of its controls', async () => {
		setMessages({ video: { play: 'Lire', settings: 'Réglages' } });

		await render(Video, {
			'aria-label': 'Démo',
			showSettings: true,
			messages: { mute: 'Muet', normalSpeed: 'Normale', playbackSpeed: 'Vitesse' }
		});

		await expect.element(button('Lire')).toHaveAttribute('data-video-play');
		await expect.element(button('Muet')).toBeInTheDocument();
		await button('Réglages').click();
		await expect.element(page.getByRole('button', { name: /Vitesse\s*Normale/ })).toBeVisible();
	});

	it('translates a combobox, the chips of a select and the sidebar toggle', async () => {
		setMessages({
			combobox: { empty: 'Aucun résultat' },
			select: { selected: 'Choisis' },
			sidebarToggle: { label: 'Basculer' }
		});

		await render(MessagesHarness);
		await page.getByRole('combobox', { name: 'Fruit' }).click();

		await expect.element(page.getByText('Aucun résultat')).toBeVisible();
		await expect.element(page.getByRole('list', { name: 'Choisis' })).toBeInTheDocument();
		await expect.element(button('Basculer')).toBeInTheDocument();
	});

	it('translates every button of a pagination bar', async () => {
		setMessages({
			pagination: {
				first: 'Début',
				previous: 'Précédente',
				last: 'Fin',
				skipBack: (pages) => `Reculer de ${pages}`,
				skipForward: (pages) => `Avancer de ${pages}`
			}
		});

		await render(Pagination, { page: 20, pageCount: 40, showFirstLast: true });

		for (const name of ['Début', 'Précédente', 'Fin', 'Reculer de 10', 'Avancer de 10']) {
			await expect.element(button(name)).toBeInTheDocument();
		}
	});

	it('translates the controls of a video player', async () => {
		setMessages({
			video: {
				replay: 'Revoir',
				fullscreen: 'Plein écran',
				seek: 'Position',
				position: (elapsed, total) => `${elapsed} sur ${total}`,
				time: (shown, total) => `${shown} sur ${total}, restant`,
				volume: 'Niveau',
				speed: 'Allure',
				playbackSpeed: 'Vitesse',
				settings: 'Réglages',
				back: (label) => `Quitter ${label}`
			}
		});
		await render(Video, { 'aria-label': 'Démo', showSettings: true });

		await expect.element(button('Plein écran')).toBeInTheDocument();
		await expect.element(button('0:00 sur 0:00, restant')).toBeInTheDocument();
		const seek = page.getByRole('slider', { name: 'Position' });
		await expect.element(seek).toHaveAttribute('aria-valuetext', '0:00 sur 0:00');
		expect(document.querySelector('[aria-label="Niveau"]')).not.toBeNull();

		await button('Réglages').click();
		await page.getByRole('button', { name: /Vitesse/ }).click();
		await expect.element(page.getByRole('slider', { name: 'Allure' })).toBeVisible();
		await expect.element(button('Quitter Vitesse')).toBeVisible();

		const video = document.querySelector('video')!;
		Object.defineProperty(video, 'ended', { value: true });
		video.dispatchEvent(new Event('ended'));
		await expect.element(button('Revoir')).toBeInTheDocument();
	});

	it('lets the messages of one feedback component win over the app-wide ones', async () => {
		setMessages({
			spinner: { label: 'Global' },
			toast: { dismiss: 'Global' },
			toaster: { label: 'Global' },
			sidebarToggle: { label: 'Global' },
			confirmation: { trigger: 'Global' }
		});

		await render(Spinner, { messages: { label: 'Envoi' } });
		await render(Toast, { children, duration: 0, messages: { dismiss: 'Fermer' } });
		await render(Toaster, { messages: { label: 'Alertes' } });
		await render(Confirmation, {
			itemName: 'x',
			messages: { trigger: 'Retirer' },
			onconfirm: () => {}
		});
		await render(MessagesHarness, { toggleMessages: { label: 'Basculer' } });

		await expect.element(page.getByRole('status', { name: 'Envoi' })).toBeInTheDocument();
		await expect.element(button('Fermer')).toBeVisible();
		await expect.element(button('Retirer')).toBeVisible();
		await expect.element(button('Basculer')).toBeInTheDocument();
		expect(document.querySelector('.toaster')?.getAttribute('aria-label')).toBe('Alertes');
		expect(page.getByRole('button', { name: 'Global' }).query()).toBeNull();
	});

	it('lets the messages of one instance win over the app-wide ones', async () => {
		setMessages({ input: { showPassword: 'Global' }, select: { selected: 'Global' } });

		await render(Input, {
			label: 'Secret',
			type: 'password',
			revealable: true,
			messages: { showPassword: 'Voir' }
		});
		await render(MessagesHarness, { selectMessages: { selected: 'Choisis' } });

		await expect.element(button('Voir')).toBeVisible();
		await expect.element(page.getByRole('list', { name: 'Choisis' })).toBeInTheDocument();
	});
});
