import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import Toast from '#lib/primitives/toast/Toast.svelte';
import preview from '../../../.storybook/preview';
import ToastDefault from '#lib/primitives/toast/stories/ToastDefault.svelte';
import ToastDefaultSource from '#lib/primitives/toast/stories/ToastDefault.svelte?raw';
import ToastError from '#lib/primitives/toast/stories/ToastError.svelte';
import ToastErrorSource from '#lib/primitives/toast/stories/ToastError.svelte?raw';
import ToastStack from '#lib/primitives/toast/stories/ToastStack.svelte';
import ToastStackSource from '#lib/primitives/toast/stories/ToastStack.svelte?raw';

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
	component: Toast,
	argTypes: {
		variant: { control: 'select', options: ['info', 'error'] },
		duration: { control: 'number' }
	}
});

export const Default = meta.story({
	...demo(ToastDefault, ToastDefaultSource),
	args: { duration: 4000 }
});

Default.test('interaction', async ({ canvasElement }) => {
	await settle(canvasElement);
});

export const Error = meta.story({
	...demo(ToastError, ToastErrorSource),
	args: { variant: 'error', duration: 4000 }
});

Error.test('interaction', async ({ canvasElement }) => {
	await settle(canvasElement);
});

export const Stack = meta.story({
	...demo(ToastStack, ToastStackSource, { layout: 'fullscreen' })
});

Stack.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Info' }));
	await userEvent.click(canvas.getByRole('button', { name: 'Error' }));
	await waitFor(() => expect(canvas.getByRole('status')).toBeVisible());
	await waitFor(() => expect(canvas.getByRole('alert')).toBeVisible());
	await new Promise((resolve) => setTimeout(resolve, 500));
});
