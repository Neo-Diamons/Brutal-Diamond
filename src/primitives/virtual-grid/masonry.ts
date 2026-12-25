/** Where `layoutMasonry` put one item. */
export type Placement = {
	/** Index of the item in the full list. */
	index: number;
	/** Column the item sits in, from `0`. */
	column: number;
	/** Distance from the top of the grid to the top of the item. */
	top: number;
	/** Height of the item. */
	height: number;
	/** Whether the item takes the whole width. */
	full: boolean;
};

/** Every item placed in columns, and the height of the whole grid. */
export type MasonryLayout = {
	/** Placements in the order of the items. */
	placements: readonly Placement[];
	/** Placements of each column, from top to bottom. */
	columns: readonly (readonly Placement[])[];
	/** Height of the tallest column. */
	height: number;
};

/** How `layoutGrid` flows the items into columns. */
export type GridFlow = 'masonry' | 'rows';

/** One item to place. */
export type GridEntry = {
	/** Height of the item. */
	height: number;
	/** Whether the item takes the whole width and sits between two rows. Defaults to `false`. */
	full?: boolean;
};

/**
 * Turns a requested number of columns into a usable one: rounded down, and `1` when it is below
 * `1`, not a number or infinite.
 *
 * @param requested - Number of columns asked for.
 */
export function columnsOf(requested: number): number {
	const whole = Math.floor(requested);
	return Number.isFinite(whole) && whole >= 1 ? whole : 1;
}

/**
 * Places the items in columns, either each in the shortest column (`'masonry'`) or left to right in
 * rows (`'rows'`). An item that is `full` takes the whole width, below everything above it.
 *
 * @param entries - Height of each item, and whether it spans the whole width.
 * @param columnCount - Number of columns, at least `1`.
 * @param gap - Space between two items, in pixels.
 * @param flow - How the items fill the columns. Defaults to `'masonry'`.
 */
export function layoutGrid(
	entries: readonly GridEntry[],
	columnCount: number,
	gap: number,
	flow: GridFlow = 'masonry'
): MasonryLayout {
	const count = columnsOf(columnCount);
	const bottoms = Array.from({ length: count }, () => 0);
	const columns: Placement[][] = Array.from({ length: count }, () => []);
	const placements: Placement[] = [];
	let rowTop = 0;
	let rowHeight = 0;
	let rowFill = 0;

	function put(index: number, column: number, top: number, entry: GridEntry): void {
		const placement = { index, column, top, height: entry.height, full: entry.full === true };
		columns[column].push(placement);
		placements.push(placement);
	}

	function closeRow(): void {
		if (rowFill === 0) return;
		rowTop += rowHeight + gap;
		rowHeight = 0;
		rowFill = 0;
	}

	entries.forEach((entry, index) => {
		if (entry.full) {
			closeRow();
			const top = flow === 'rows' ? rowTop : Math.max(...bottoms);
			put(index, 0, top, entry);
			bottoms.fill(top + entry.height + gap);
			rowTop = top + entry.height + gap;
			return;
		}

		if (flow === 'rows') {
			if (rowFill === count) closeRow();
			put(index, rowFill, rowTop, entry);
			rowHeight = Math.max(rowHeight, entry.height);
			rowFill += 1;
			return;
		}

		const column = bottoms.indexOf(Math.min(...bottoms));
		put(index, column, bottoms[column], entry);
		bottoms[column] += entry.height + gap;
	});

	closeRow();
	const height = flow === 'rows' ? rowTop - gap : Math.max(...bottoms) - gap;
	return { placements, columns, height: entries.length ? height : 0 };
}

/**
 * Places each item in the column that is currently the shortest, so the columns end up level.
 *
 * @param heights - Height of each item, in pixels.
 * @param columnCount - Number of columns, at least `1`.
 * @param gap - Space between two items of a column, in pixels.
 */
export function layoutMasonry(
	heights: readonly number[],
	columnCount: number,
	gap: number
): MasonryLayout {
	return layoutGrid(
		heights.map((height) => ({ height })),
		columnCount,
		gap
	);
}

function firstEndingAfter(column: readonly Placement[], position: number): number {
	let low = 0;
	let high = column.length;
	while (low < high) {
		const middle = Math.floor((low + high) / 2);
		const { top, height } = column[middle];
		if (top + height > position) high = middle;
		else low = middle + 1;
	}
	return low;
}

/**
 * Lists the placements that touch a band of the grid, in the order of the items.
 *
 * @param layout - Result of `layoutMasonry`.
 * @param from - Top of the band, relative to the top of the grid.
 * @param to - Bottom of the band, relative to the top of the grid.
 */
export function placementsBetween(layout: MasonryLayout, from: number, to: number): Placement[] {
	const found: Placement[] = [];

	for (const column of layout.columns) {
		for (let at = firstEndingAfter(column, from); at < column.length; at++) {
			if (column[at].top >= to) break;
			found.push(column[at]);
		}
	}

	return found.sort((a, b) => a.index - b.index);
}

/**
 * Measures a grid whose items all have the same height, without placing them.
 *
 * @param count - Number of items.
 * @param columnCount - Number of columns, at least `1`.
 * @param height - Height of each item, in pixels.
 * @param gap - Space between two items, in pixels.
 */
export function uniformHeight(
	count: number,
	columnCount: number,
	height: number,
	gap: number
): number {
	const rows = Math.ceil(count / columnsOf(columnCount));
	return rows > 0 ? rows * height + (rows - 1) * gap : 0;
}

/**
 * Places only the items of a grid of equal items that touch a band of the grid, from arithmetic,
 * so the cost does not depend on the number of items.
 *
 * @param count - Number of items.
 * @param columnCount - Number of columns, at least `1`.
 * @param height - Height of each item, in pixels.
 * @param gap - Space between two items, in pixels.
 * @param from - Top of the band, relative to the top of the grid.
 * @param to - Bottom of the band, relative to the top of the grid.
 */
export function uniformPlacementsBetween(
	count: number,
	columnCount: number,
	height: number,
	gap: number,
	from: number,
	to: number
): Placement[] {
	const columns = columnsOf(columnCount);
	const stride = height + gap;
	if (count <= 0 || stride <= 0) return [];

	const rows = Math.ceil(count / columns);
	const firstRow = Math.max(0, Math.floor((from - height) / stride) + 1);
	const lastRow = Math.min(rows - 1, Math.ceil(to / stride) - 1);
	const found: Placement[] = [];

	for (let row = firstRow; row <= lastRow; row++) {
		for (let column = 0; column < columns; column++) {
			const index = row * columns + column;
			if (index >= count) break;
			found.push({ index, column, top: row * stride, height, full: false });
		}
	}

	return found;
}
