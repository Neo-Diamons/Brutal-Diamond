/** Screen sizes a story can be resized to. */
export const devices = [
	{ title: 'Desktop', width: '', height: '', className: 'bd-device-desktop' },
	{ title: 'Mobile', width: '834px', height: '1112px', className: 'bd-device-mobile' },
	{ title: 'Phone', width: '390px', height: '844px', className: 'bd-device-phone' }
];

/**
 * Builds the canvas actions of a docs page that resize the story to each device.
 *
 * Pass the result to `parameters.docs.canvas.additionalActions`.
 */
export const deviceActions = () =>
	devices.map(({ title, width, height, className }) => ({
		title,
		className,
		onClick: () => {
			let block = document.activeElement?.parentElement;
			while (block && !block.querySelector('[id^="story--"][id$="-inner"]')) {
				block = block.parentElement;
			}
			const canvas = block?.querySelector<HTMLElement>('[id^="story--"][id$="-inner"]');
			if (!canvas) return;
			canvas.style.width = width;
			canvas.style.setProperty('--shell-story-height', height);
			canvas.style.maxWidth = '100%';
			canvas.style.marginInline = 'auto';
		}
	}));
