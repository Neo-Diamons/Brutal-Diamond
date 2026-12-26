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

/** Local rule: gallery showcases are alphabetical by full name, like the Storybook tree, and link to their own story */
const gallerySorted: Rule.RuleModule = {
	meta: {
		type: 'suggestion',
		schema: [],
		messages: {
			order: '"{{name}}" must come before "{{previous}}" in the gallery.',
			title: '"{{name}}" links to "{{title}}"; expected "Primitives/{{name}}".'
		}
	},
	create(context) {
		let previous = '';
		return {
			SvelteRenderTag(node: Rule.Node) {
				const { expression } = node as unknown as {
					expression: { callee: { name?: string }; arguments: { value?: unknown }[] };
				};
				if (expression.callee.name !== 'showcase') return;
				const [name, title] = expression.arguments.map(({ value }) => String(value));
				if (title !== `Primitives/${name}`) {
					context.report({ node, messageId: 'title', data: { name, title } });
				}
				if (previous && previous.localeCompare(name, 'en') > 0) {
					context.report({ node, messageId: 'order', data: { name, previous } });
				}
				previous = name;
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

const local = { rules: { 'jsdoc-only': jsdocOnly, 'gallery-sorted': gallerySorted } };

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
		plugins: { local },
		rules: { 'local/jsdoc-only': 'error' }
	},
	{
		files: ['src/**/*.{ts,svelte}', 'scripts/**/*.ts'],
		ignores: ['**/*.test.*', '**/*.stories.ts', '**/stories/**'],
		rules: { 'max-lines': ['error', 400] }
	},
	{
		files: ['src/stories/GalleryAllPrimitives.svelte'],
		plugins: { local },
		rules: { 'local/gallery-sorted': 'error' }
	}
);
