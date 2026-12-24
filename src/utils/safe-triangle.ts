/** A point in viewport pixels. */
export type Point = { x: number; y: number };

/**
 * Area the pointer may cross on its way from a sub-menu trigger to the sub-menu without that
 * counting as leaving the trigger: the triangle from the pointer to the two near corners of the
 * panel, widened to the panel itself.
 *
 * @param from - Pointer position when it left the trigger.
 * @param panel - Box of the sub-menu panel.
 * @returns A test for a point, true while it is inside the area.
 */
export function safeTriangle(from: Point, panel: DOMRect): (x: number, y: number) => boolean {
	const isBeside = from.x <= panel.left;
	const edge = isBeside ? panel.left : panel.right;
	const first: Point = { x: edge, y: panel.top };
	const second: Point = { x: edge, y: panel.bottom };

	return (x, y) => {
		const point: Point = { x, y };
		const isInPanel = x >= panel.left && x <= panel.right && y >= panel.top && y <= panel.bottom;
		return isInPanel || isInTriangle(point, from, first, second);
	};
}

/**
 * Tells whether a point lies inside, or on the edge of, a triangle.
 *
 * @param point - Point to test.
 * @param a - First corner.
 * @param b - Second corner.
 * @param c - Third corner.
 */
export function isInTriangle(point: Point, a: Point, b: Point, c: Point): boolean {
	const sides = [cross(a, b, point), cross(b, c, point), cross(c, a, point)];
	const hasNegative = sides.some((side) => side < 0);
	const hasPositive = sides.some((side) => side > 0);

	return !(hasNegative && hasPositive);
}

function cross(a: Point, b: Point, point: Point): number {
	return (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
}
