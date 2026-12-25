/** Something a keyboard shortcut asks the player to do. */
export type VideoShortcut =
	| { type: 'toggle' }
	| { type: 'seek-by'; seconds: number }
	| { type: 'seek-to'; ratio: number }
	| { type: 'volume-by'; delta: number }
	| { type: 'mute' }
	| { type: 'fullscreen' };

/** Where the key was pressed, since sliders and buttons already use some keys. */
export type VideoShortcutTarget = {
	/** Whether focus is on a range input, which uses the arrows, Home and End itself. */
	isRange: boolean;
	/** Whether focus is on a button, which uses Space and Enter itself. */
	isButton: boolean;
	/** Whether the player reads right to left, which mirrors the horizontal arrows. */
	rtl?: boolean;
};

const SHORT_SEEK = 5;
const LONG_SEEK = 10;
const VOLUME_STEP = 0.05;

/**
 * Finds what a key does in a video player.
 *
 * @param key - Value of `KeyboardEvent.key`.
 * @param target - Where the key was pressed.
 */
export function getShortcut(key: string, target: VideoShortcutTarget): VideoShortcut | undefined {
	const lower = key.toLowerCase();

	if (key === ' ') return target.isButton ? undefined : { type: 'toggle' };
	if (lower === 'k') return { type: 'toggle' };
	if (lower === 'm') return { type: 'mute' };
	if (lower === 'f') return { type: 'fullscreen' };
	if (lower === 'j') return { type: 'seek-by', seconds: -LONG_SEEK };
	if (lower === 'l') return { type: 'seek-by', seconds: LONG_SEEK };

	if (target.isRange) return undefined;

	const forward = target.rtl ? 'ArrowLeft' : 'ArrowRight';
	const backward = target.rtl ? 'ArrowRight' : 'ArrowLeft';
	if (key === backward) return { type: 'seek-by', seconds: -SHORT_SEEK };
	if (key === forward) return { type: 'seek-by', seconds: SHORT_SEEK };
	if (key === 'ArrowUp') return { type: 'volume-by', delta: VOLUME_STEP };
	if (key === 'ArrowDown') return { type: 'volume-by', delta: -VOLUME_STEP };
	if (key === 'Home') return { type: 'seek-to', ratio: 0 };
	if (key === 'End') return { type: 'seek-to', ratio: 1 };

	const isDigit = key.length === 1 && key >= '0' && key <= '9';
	if (isDigit) return { type: 'seek-to', ratio: Number(key) / 10 };

	return undefined;
}
