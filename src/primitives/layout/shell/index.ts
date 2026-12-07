import ShellRoot from './ShellRoot.svelte';
import ShellMain from './ShellMain.svelte';

/** Parts of an app shell: `Shell.Root` and `Shell.Main`. */
export const Shell = {
	Root: ShellRoot,
	Main: ShellMain
};

export type { ShellRootProps } from './ShellRoot.svelte';
export type { ShellMainProps } from './ShellMain.svelte';
