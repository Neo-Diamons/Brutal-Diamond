import { createRawSnippet } from 'svelte';

/** Children that show this text. */
export const label = (text: string) =>
	createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));
