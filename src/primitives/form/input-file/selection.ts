import type { FileRejection, FileRejectionReason, InputFileMessages } from './InputFile.svelte';
import { formatSize, isAccepted, isSameFile } from './file-utils';

/** What a file must satisfy to join the selection. */
export type SelectionLimits = {
	/** Accepted types, as in the `accept` attribute. */
	accept?: string | null;
	/** Largest accepted file, in bytes. */
	maxSize?: number;
	/** Most files that can be kept at once. */
	maxFiles?: number;
};

/** Every text of the field with its English default. */
export const defaultMessages: Required<Omit<InputFileMessages, 'prompt'>> = {
	dropToAdd: 'Drop to add',
	dropRejected: 'This file type is not accepted',
	chooseFile: 'Choose a file',
	chooseFiles: 'Choose files',
	dropFile: 'Drop a file here or click to browse',
	dropFiles: 'Drop files here or click to browse',
	replace: 'Click or drop to replace',
	uploaded: 'Uploaded',
	accepted: (accept) => `Accepted: ${accept}`,
	maxSize: (size) => `Max ${size}`,
	rejectedType: (name) => `${name}: file type not accepted.`,
	rejectedSize: (name, max) => `${name}: larger than ${max}.`,
	rejectedCount: (name, max) => `${name}: no more than ${max} files.`,
	remove: (name) => `Remove ${name}`,
	selected: 'Selected files',
	added: (count) => (count === 1 ? '1 file added' : `${count} files added`),
	removed: (name) => `${name} removed`
};

/**
 * Tells why a file cannot join the kept files, or `undefined` when it can.
 *
 * @param file - File to check.
 * @param kept - Files already in the selection.
 * @param limits - What the file must satisfy.
 */
function verdict(
	file: File,
	kept: File[],
	{ accept, maxSize, maxFiles }: SelectionLimits
): FileRejectionReason | 'duplicate' | undefined {
	if (!isAccepted(file, accept)) return 'type';
	if (maxSize !== undefined && file.size > maxSize) return 'size';
	if (kept.some((other) => isSameFile(other, file))) return 'duplicate';
	if (maxFiles !== undefined && kept.length >= maxFiles) return 'count';
	return undefined;
}

/**
 * Adds the valid files to the kept ones and lists the refused ones. Duplicates are ignored.
 *
 * @param picked - Files the user chose.
 * @param kept - Files the valid ones are added to.
 * @param limits - What each file must satisfy.
 */
export function selectFiles(
	picked: File[],
	kept: File[],
	limits: SelectionLimits
): { files: File[]; added: number; rejections: FileRejection[] } {
	const files = [...kept];
	const rejections: FileRejection[] = [];
	for (const file of picked) {
		const reason = verdict(file, files, limits);
		if (reason === undefined) files.push(file);
		else if (reason !== 'duplicate') rejections.push({ file, reason });
	}
	return { files, added: files.length - kept.length, rejections };
}

/**
 * Writes the error message of a refused file.
 *
 * @param rejection - The refused file and why.
 * @param text - Texts of the field.
 * @param limits - Limits quoted in the message.
 */
export function rejectionMessage(
	{ file, reason }: FileRejection,
	text: InputFileMessages,
	{ maxSize, maxFiles }: SelectionLimits
): string {
	if (reason === 'type') return text.rejectedType(file.name);
	if (reason === 'size') return text.rejectedSize(file.name, formatSize(maxSize as number));
	return text.rejectedCount(file.name, maxFiles as number);
}
