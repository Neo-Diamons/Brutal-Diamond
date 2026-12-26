import type { InputFileMessages } from '#lib/primitives/form/input-file/InputFile.svelte';

/** Texts built into `Confirmation`. */
export type ConfirmationMessages = {
	/** Text of the button that opens the dialog. */
	trigger: string;
	/** Title of the dialog. */
	title: (itemName: string) => string;
	/** Body text of the dialog. */
	description: string;
	/** Text of the button that confirms. */
	confirm: string;
	/** Text of the button that cancels. */
	cancel: string;
};

/** Texts built into `Combobox.Content`. */
export type ComboboxMessages = {
	/** Text shown when no item matches what was typed. */
	empty: string;
};

/** Texts built into `Input`. */
export type InputMessages = {
	/** Accessible name of the button that shows the password. */
	showPassword: string;
};

/** Texts built into `InputNumber`. */
export type InputNumberMessages = {
	/** Accessible name of the button that increases the number. */
	increase: string;
	/** Accessible name of the button that decreases the number. */
	decrease: string;
	/** Accessible name of the button that opens the slider. */
	showSlider: string;
	/** Accessible name of the panel holding the slider, given the label of the field. */
	sliderPanel: (label?: string) => string;
	/** Accessible name of the slider, given the label of the field. */
	sliderValue: (label?: string) => string;
};

/** Texts built into `Pagination`. */
export type PaginationMessages = {
	/** Accessible name of the bar. */
	label: string;
	/** Accessible name of the button of a page. */
	page: (page: number) => string;
	/** Accessible name of the button going to the first page. */
	first: string;
	/** Accessible name of the button going to the previous page. */
	previous: string;
	/** Accessible name of the button going to the next page. */
	next: string;
	/** Accessible name of the button going to the last page. */
	last: string;
	/** Accessible name of the button skipping back. */
	skipBack: (pages: number) => string;
	/** Accessible name of the button skipping forward. */
	skipForward: (pages: number) => string;
};

/** Texts built into `Select.Trigger` and `Combobox.Input`. */
export type SelectMessages = {
	/** Accessible name of the list of chosen items. */
	selected: string;
};

/** Texts built into `Sheet`. */
export type SheetMessages = {
	/** Accessible name of the backdrop that closes the sheet, given its label. */
	close: (label: string) => string;
};

/** Texts built into `Sidebar.Toggle`. */
export type SidebarToggleMessages = {
	/** Accessible name of the button. */
	label: string;
};

/** Texts built into `Spinner`. */
export type SpinnerMessages = {
	/** Accessible name of the spinner, also shown with `showLabel`. */
	label: string;
};

/** Texts built into `Toast`. */
export type ToastMessages = {
	/** Accessible name of the dismiss button. */
	dismiss: string;
};

/** Texts built into `Toaster`. */
export type ToasterMessages = {
	/** Accessible name of the notification region. */
	label: string;
};

/** Texts built into `Video` and the `VideoPlayer` parts. */
export type VideoMessages = {
	/** Accessible name of the play button. */
	play: string;
	/** Accessible name of the play button once the video ended. */
	replay: string;
	/** Accessible name of the fullscreen button. */
	fullscreen: string;
	/** Accessible name of the seek bar. */
	seek: string;
	/** Position read out by the seek bar. */
	position: (elapsed: string, total: string) => string;
	/** Accessible name of the time button. */
	time: (shown: string, total: string) => string;
	/** Accessible name of the mute button. */
	mute: string;
	/** Accessible name of the volume slider. */
	volume: string;
	/** Name of the settings button and menu. */
	settings: string;
	/** Name of the line opening the playback speeds. */
	playbackSpeed: string;
	/** Accessible name of the speed slider. */
	speed: string;
	/** Name of the normal playback speed. */
	normalSpeed: string;
	/** Accessible name of the line leaving a sub-menu, given its name. */
	back: (label: string) => string;
};

/** Built-in texts to replace across the app, by component. Missing entries keep their English text. */
export type Messages = {
	/** Texts of `Combobox.Content`. */
	combobox?: Partial<ComboboxMessages>;
	/** Texts of `Confirmation`. */
	confirmation?: Partial<ConfirmationMessages>;
	/** Texts of `Input`. */
	input?: Partial<InputMessages>;
	/** Texts of `InputFile`. */
	inputFile?: Partial<InputFileMessages>;
	/** Texts of `InputNumber`. */
	inputNumber?: Partial<InputNumberMessages>;
	/** Texts of `Pagination`. */
	pagination?: Partial<PaginationMessages>;
	/** Texts of `Select.Trigger` and `Combobox.Input`. */
	select?: Partial<SelectMessages>;
	/** Texts of `Sheet`. */
	sheet?: Partial<SheetMessages>;
	/** Texts of `Sidebar.Toggle`. */
	sidebarToggle?: Partial<SidebarToggleMessages>;
	/** Texts of `Spinner`. */
	spinner?: Partial<SpinnerMessages>;
	/** Texts of `Toast`. */
	toast?: Partial<ToastMessages>;
	/** Texts of `Toaster`. */
	toaster?: Partial<ToasterMessages>;
	/** Texts of `Video` and the `VideoPlayer` parts. */
	video?: Partial<VideoMessages>;
};

let current = $state.raw<Messages>({});

/**
 * Replaces built-in texts across the app, such as to translate them. The `messages` prop of a component
 * wins over these.
 *
 * @param messages - Texts by component; `{}` goes back to English.
 */
export function setMessages(messages: Messages): void {
	current = messages;
}

/**
 * Reads the texts set with `setMessages`.
 *
 * @returns The texts by component.
 */
export function getMessages(): Messages {
	return current;
}

/**
 * Layers the app-wide texts of a component, then those of one instance, over its English ones.
 * Entries set to `undefined` are ignored.
 *
 * @param component - Which component the texts belong to.
 * @param defaults - English texts.
 * @param own - Texts of one instance.
 */
export function resolveMessages<T extends object>(
	component: keyof Messages,
	defaults: T,
	own?: Partial<T>
): T {
	const merged = { ...defaults };
	for (const source of [current[component] as Partial<T> | undefined, own]) {
		for (const [key, value] of Object.entries(source ?? {})) {
			if (value !== undefined) merged[key as keyof T] = value as T[keyof T];
		}
	}
	return merged;
}
