const LITERAL_LENGTH = /(?<![\w.#-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem)\b/;
const LITERAL_DURATION = /(?<![\w.#-])(?:\d+\.?\d*|\.\d+)m?s\b/;

/** @type {import('stylelint').Config} */
export default {
	ignoreFiles: [
		'**/node_modules/**',
		'dist/**',
		'coverage/**',
		'storybook-static/**',
		'.examples/**',
		'**/*.stories.svelte',
		'**/*.test.svelte'
	],
	overrides: [
		{ files: ['**/*.svelte'], customSyntax: 'postcss-html' },
		{
			files: ['src/styles/**/*.css'],
			rules: {
				'color-no-hex': null,
				'color-named': null,
				'function-disallowed-list': null,
				'declaration-property-value-disallowed-list': null
			}
		}
	],
	rules: {
		'declaration-no-important': true,
		'color-no-hex': true,
		'color-named': 'never',
		'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch'],
		'property-disallowed-list': [
			'float',
			'left',
			'right',
			/^(margin|padding)-(left|right)$/,
			/^border-(left|right)(-|$)/
		],
		'declaration-property-value-disallowed-list': {
			'/^--/': [LITERAL_LENGTH],
			'/^(?!--).+/': [LITERAL_LENGTH],
			'/^(transition|animation)/': [LITERAL_DURATION],
			'text-align': ['left', 'right']
		}
	}
};
