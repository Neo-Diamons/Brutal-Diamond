import VideoMenuGroup from './VideoMenuGroup.svelte';
import VideoMenuItem from './VideoMenuItem.svelte';
import VideoMenuOption from './VideoMenuOption.svelte';
import VideoMenuSlider from './VideoMenuSlider.svelte';
import VideoMenuSub from './VideoMenuSub.svelte';
import VideoMenuToggle from './VideoMenuToggle.svelte';

/** Parts of the settings menu of `Video`: `VideoMenu.Item`, `VideoMenu.Sub`, `VideoMenu.Group`, `VideoMenu.Option`, `VideoMenu.Toggle` and `VideoMenu.Slider`. */
export const VideoMenu = {
	Item: VideoMenuItem,
	Sub: VideoMenuSub,
	Group: VideoMenuGroup,
	Option: VideoMenuOption,
	Toggle: VideoMenuToggle,
	Slider: VideoMenuSlider
};

export type { VideoMenuGroupProps } from './VideoMenuGroup.svelte';
export type { VideoMenuItemProps } from './VideoMenuItem.svelte';
export type { VideoMenuOptionProps } from './VideoMenuOption.svelte';
export type { VideoMenuSliderProps } from './VideoMenuSlider.svelte';
export type { VideoMenuSubProps } from './VideoMenuSub.svelte';
export type { VideoMenuToggleProps } from './VideoMenuToggle.svelte';
