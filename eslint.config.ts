import { execFileSync } from 'node:child_process';
import path from 'node:path';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import type { Linter, Rule } from 'eslint';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import storybook from 'eslint-plugin-storybook';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

const DIRECTIVE = /^\s*(eslint|@ts-|svelte-ignore|prettier-ignore)|^\/\s*<reference/;

/** Local rule: only JSDoc blocks and tool directives may be comments */
const jsdocOnly: Rule.RuleModule = {
	meta: {
		type: 'suggestion',
		schema: [],
		messages: {
			plain: 'Only JSDoc comments are allowed; move this into a JSDoc or the commit message.'
		}
	},
	create(context) {
		return {
			Program() {
				for (const comment of context.sourceCode.getAllComments()) {
					const isJsdoc = comment.type === 'Block' && comment.value.startsWith('*');
					if (isJsdoc || DIRECTIVE.test(comment.value) || !comment.loc) continue;
					context.report({ loc: comment.loc, messageId: 'plain' });
				}
			}
		};
	}
};

/** Glob of every linked git worktree checked out inside this repository, wherever it lives */
function linkedWorktrees(): string[] {
	const listing = execFileSync('git', ['worktree', 'list', '--porcelain'], {
		cwd: import.meta.dirname,
		encoding: 'utf8'
	});
	return listing
		.split('\n')
		.filter((line) => line.startsWith('worktree '))
		.map((line) => path.relative(import.meta.dirname, line.slice('worktree '.length)))
		.filter((dir) => dir && !dir.startsWith('..'))
		.map((dir) => `${dir}/**`);
}

const storybookRecommended = storybook.configs['flat/recommended'] as unknown as Linter.Config[];

export default defineConfig(
	includeIgnoreFile(path.resolve(import.meta.dirname, '.gitignore')),
	{ ignores: linkedWorktrees() },
	js.configs.recommended,
	ts.configs.recommended,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	...storybookRecommended,
	{
		languageOptions: { globals: globals.browser },
		rules: { 'no-undef': 'off' }
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	{
		files: ['src/primitives/**/*.svelte'],
		rules: { 'svelte/no-navigation-without-resolve': 'off' }
	},
	{
		files: ['**/*.{ts,svelte}'],
		plugins: { local: { rules: { 'jsdoc-only': jsdocOnly } } },
		rules: { 'local/jsdoc-only': 'error' }
	}
);
