import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Toast, Toaster } from '#lib/primitives/toast';
import preview from '../../../.storybook/preview';
import ToastStack from '#lib/primitives/toast/stories/ToastStack.svelte';
import ToastStackSource from '#lib/primitives/toast/stories/ToastStack.svelte?raw';
import ToastShowcase from '#lib/primitives/toast/stories/ToastShowcase.svelte';
import ToastShowcaseSource from '#lib/primitives/toast/stories/ToastShowcase.svelte?raw';
import ToastUsage from '#lib/primitives/toast/stories/ToastUsage.svelte';
import ToastUsageSource from '#lib/primitives/toast/stories/ToastUsage.svelte?raw';
import ToastVariants from '#lib/primitives/toast/stories/ToastVariants.svelte';
import ToastVariantsSource from '#lib/primitives/toast/stories/ToastVariants.svelte?raw';

/** Waits until every entering animation of the story has finished, including pending ones. */
const settle = async (canvasElement: HTMLElement) => {
	await waitFor(() =>
		expect(canvasElement.querySelector('[role="status"], [role="alert"]')).toBeVisible()
	);
	await waitFor(() =>
		expect(
			canvasElement
				.getAnimations({ subtree: true })
				.filter((a) => a.pending || a.playState === 'running')
		).toHaveLength(0)
	);
};

const meta = preview.meta({
	title: 'Primitives/Toast',
	subcomponents: { Toaster },
	component: Toast,
	argTypes: {
		variant: { control: 'select', options: ['info', 'error'] },
		duration: { control: 'number' }
	}
});

export const Showcase = meta.story({
	...demo(ToastShowcase, ToastShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({
	...demo(ToastUsage, ToastUsageSource),
	args: { duration: 4000 }
});

Usage.test('interaction', async ({ canvasElement }) => {
	await settle(canvasElement);
});

export const Variants = meta.story({ ...demo(ToastVariants, ToastVariantsSource) });

Variants.test('interaction', async ({ canvasElement }) => {
	await settle(canvasElement);
});

export const Stack = meta.story({
	...demo(ToastStack, ToastStackSource)
});

Stack.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Info' }));
	await userEvent.click(canvas.getByRole('button', { name: 'Error' }));
	await waitFor(() => expect(canvas.getByRole('status')).toBeVisible());
	await waitFor(() => expect(canvas.getByRole('alert')).toBeVisible());
	await new Promise((resolve) => setTimeout(resolve, 500));
});
