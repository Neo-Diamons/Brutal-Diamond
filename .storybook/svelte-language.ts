type Grammar = Record<string, unknown>;

type Refractor = {
	languages: {
		typescript?: Grammar;
		javascript: Grammar;
		extend: (from: string, overrides: Grammar) => MarkupGrammar;
		insertBefore: (inside: string, before: string, tokens: Grammar, root?: unknown) => void;
		svelte?: MarkupGrammar;
	};
};

type MarkupGrammar = Grammar & {
	tag: { pattern: RegExp; inside: Grammar & { tag: unknown } };
	script: { inside: Record<string, { inside: Grammar }> };
};

const oneOf = (...alternatives: string[]): string => `(?:${alternatives.join('|')})`;

const NESTED_BRACES = '(?:[^{}]|\\{(?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*\\})*';
const EXPRESSION = `\\{${NESTED_BRACES}\\}`;
const BLOCK_TAG = `\\{[#:/@]\\w+${NESTED_BRACES}\\}`;
const QUOTED = oneOf('"[^"]*"', "'[^']*'");

const TAG_NAME = '[^\\s>/=$<%]+';
const ATTRIBUTE_NAME = oneOf('[^\\s>/=]+', EXPRESSION);
const ATTRIBUTE_VALUE = oneOf(QUOTED, EXPRESSION, `[^\\s'">=]+(?=[\\s>])`);
const ATTRIBUTE = `\\s*${ATTRIBUTE_NAME}${oneOf(`\\s*=\\s*${ATTRIBUTE_VALUE}`, '(?=[\\s/>])')}`;
const TAG = new RegExp(`</?(?!\\d)${TAG_NAME}(?:\\s(?:${ATTRIBUTE})+)?\\s*/?>`);

const ARROW_FUNCTION = /\s*=\s*(?:async\s*)?\([^()]*\)\s*(?::[^=;]+)?=>/.source;
const FUNCTION_NAME = new RegExp(`\\b[A-Za-z_$][\\w$]*(?=\\(|${ARROW_FUNCTION})`);
const NAME = /\b[A-Za-z_$][\w$]*\b/;

const toRegExp = (source: string): RegExp => new RegExp(source);

const UNCOLOURED_TOKENS: Record<string, string> = {
	'property-access': 'svelte-name',
	'maybe-class-name': 'svelte-type',
	builtin: 'svelte-type'
};

/**
 * Gives the tokens that Storybook's theme leaves uncoloured a colour of ours: properties look like
 * other names, and types, such as `Metrics` or `number`, get their own.
 *
 * @param script - TypeScript, or JavaScript, grammar of the highlighter.
 */
function colourNames(script: Grammar): Grammar {
	const entries = Object.entries(script).map(([name, token]) => {
		const alias = UNCOLOURED_TOKENS[name];
		if (!alias) return [name, token];

		const definition = token instanceof RegExp ? { pattern: token } : (token as Grammar);
		return [name, { ...definition, alias }];
	});

	return Object.fromEntries(entries);
}

/**
 * Builds the grammar of code: function names, then the TypeScript grammar, then the other names,
 * so that code is coloured the same in a `<script>`, an expression and a block tag.
 *
 * @param script - TypeScript, or JavaScript, grammar of the highlighter.
 */
function codeGrammar(script: Grammar): Grammar {
	return {
		'svelte-function': { pattern: FUNCTION_NAME, alias: 'class-name' },
		...colourNames(script),
		'svelte-name': { pattern: NAME }
	};
}

/**
 * Builds what goes between the braces of a Svelte expression or block tag: the block keyword, then
 * the grammar of code.
 *
 * @param script - TypeScript, or JavaScript, grammar of the highlighter.
 */
function insideBraces(script: Grammar): Grammar {
	return {
		'svelte-each-as': {
			pattern: /(^\{#each\b[\s\S]*?\s)as(?=\s)/,
			lookbehind: true,
			alias: 'svelte-keyword'
		},
		'svelte-keyword': { pattern: /(^\{)[#:/@]\w+/, lookbehind: true },
		'svelte-function': { pattern: FUNCTION_NAME, alias: 'class-name' },
		punctuation: /\}$|^\{/,
		rest: codeGrammar(script)
	};
}

/**
 * Teaches Storybook's code blocks Svelte: markup with `{expressions}` in text and attributes, block
 * tags such as `{#each}` and `{@const}`, and the TypeScript of a `<script>`. Components, whose name
 * starts with a capital, get their own token so they can be coloured apart from HTML elements.
 *
 * @param Prism - The highlighter the language is registered on.
 */
export function svelte(Prism: Refractor): void {
	const { languages } = Prism;
	const script = languages.typescript ?? languages.javascript;
	const braces = insideBraces(script);
	const expression = { pattern: toRegExp(EXPRESSION), inside: braces };

	const markup = languages.extend('markup', {});
	languages.svelte = markup;
	const { tag } = markup;

	markup.script.inside['language-javascript'].inside = codeGrammar(script);

	tag.pattern = TAG;

	tag.inside['attr-value'] = {
		pattern: /=\s*(?:"[^"]*"|'[^']*'|[^\s'">={]+)/,
		inside: {
			punctuation: [{ pattern: /^=/, alias: 'attr-equals' }, /["']/],
			'svelte-expression': expression,
			'svelte-string': /[^{}"']+/
		}
	};
	languages.insertBefore(
		'inside',
		'attr-value',
		{
			'svelte-attr-expression': {
				pattern: toRegExp(`=\\s*${EXPRESSION}`),
				inside: {
					punctuation: { pattern: /^=/, alias: 'attr-equals' },
					'svelte-expression': expression
				}
			}
		},
		tag
	);
	tag.inside['svelte-expression'] = { pattern: toRegExp(`^${EXPRESSION}`), inside: braces };

	languages.insertBefore(
		'inside',
		'punctuation',
		{ 'svelte-component': { pattern: /(^<\/?)[A-Z][^\s>/]*/, lookbehind: true } },
		tag.inside.tag
	);

	languages.insertBefore('svelte', 'tag', {
		'svelte-block': { pattern: toRegExp(BLOCK_TAG), inside: braces },
		'svelte-expression': expression
	});
}

svelte.displayName = 'svelte';
svelte.aliases = [] as string[];
