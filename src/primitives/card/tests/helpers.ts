import { createRawSnippet } from 'svelte';

/** Children that show this text. */
export const text = (value: string) =>
	createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));
