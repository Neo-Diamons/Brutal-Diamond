import { mayAcceptType } from './file-utils';

/** Whether the files being dragged over the zone can be accepted. */
export type DragState = 'idle' | 'valid' | 'invalid';

/**
 * Judges the files being dragged, or `undefined` when the drag holds no file.
 *
 * @param event - The `dragenter` event of the zone.
 * @param accept - Accepted types, as in the `accept` attribute.
 */
export function dragStateOf(event: DragEvent, accept?: string | null): DragState | undefined {
	const dragged = Array.from(event.dataTransfer?.items ?? []).filter(
		(item) => item.kind === 'file'
	);
	if (!dragged.length) return undefined;
	return dragged.every((item) => mayAcceptType(item.type, accept)) ? 'valid' : 'invalid';
}

/**
 * Lists the files held by a paste.
 *
 * @param event - The `paste` event.
 */
export function pastedFiles(event: ClipboardEvent): File[] {
	return Array.from(event.clipboardData?.files ?? []);
}
