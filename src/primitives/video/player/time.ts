/**
 * Formats a number of seconds as a clock, like `0:07`, `3:45` or `1:02:03`.
 *
 * @param seconds - Time in seconds. Anything that is not a finite positive number gives `0:00`.
 */
export function formatTime(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return '0:00';

	const total = Math.floor(seconds);
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const rest = String(total % 60).padStart(2, '0');

	if (hours === 0) return `${minutes}:${rest}`;

	return `${hours}:${String(minutes).padStart(2, '0')}:${rest}`;
}
