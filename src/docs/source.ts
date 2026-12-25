const closingScript = '</' + 'script>';

/**
 * Removes the indentation shared by every non-empty line.
 *
 * @param code - Lines of code, indented as in their file.
 */
function dedent(code: string): string {
	const lines = code.split('\n');
	const indents = lines.filter((line) => line.trim()).map((line) => /^\s*/.exec(line)![0].length);
	const shared = Math.min(...indents);

	return lines.map((line) => line.slice(shared)).join('\n');
}

/**
 * Builds a `docs.source.transform` that puts a `<script>` before the markup of a story. Its code is
 * read from the story file itself, so it never differs from what the story runs.
 *
 * @param file - Content of the story file, imported with `?raw`.
 * @param names - Constants, `let` state and functions of the story file to show, each declared at the top level of its script and set apart by blank lines.
 */
export function withScript(file: string, names: readonly string[]): (code: string) => string {
	const blocks = file.split(/\n\s*\n(?=\t?[^\t\s])/).map((block) =>
		block
			.replace(/^\n+/, '')
			.replace(/^<script[^>]*>\n/, '')
			.split(closingScript)[0]
			.trimEnd()
	);
	const declarations = names.map((name) => {
		const starts = [
			`const ${name} `,
			`let ${name} `,
			`function ${name}(`,
			`async function ${name}(`
		];
		const block = blocks.find((candidate) =>
			starts.some((start) => candidate.trimStart().startsWith(start))
		);
		if (!block) throw new Error(`No block declares ${name} in the story file`);
		return dedent(block);
	});
	const body = declarations.reduce((code, declaration, index) => {
		if (index === 0) return declaration;

		const bothOneLine = !code.split('\n\n').at(-1)!.includes('\n') && !declaration.includes('\n');
		return `${code}${bothOneLine ? '\n' : '\n\n'}${declaration}`;
	}, '');
	const script = `<script lang="ts">\n${body.replace(/^(?=.)/gm, '\t')}\n${closingScript}`;

	return (code) => `${script}\n\n${code}`;
}
