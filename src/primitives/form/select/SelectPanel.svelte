<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getSelect } from './context';

	type Props = Omit<HTMLAttributes<HTMLUListElement>, 'children' | 'role' | 'id'> & {
		children?: Snippet;
		footer?: Snippet;
	};

	let { class: className, children, footer, ...rest }: Props = $props();

	const select = getSelect('Select.Content');

	function keepTriggerFocus(event: MouseEvent): void {
		event.preventDefault();
	}
</script>

<div
	class={['panel', className]}
	data-closed={select.open ? undefined : ''}
	role="presentation"
	onmousedown={keepTriggerFocus}
>
	<ul {...rest} id={select.listboxId} role="listbox" class="list" aria-labelledby={select.labelId}>
		{@render children?.()}
	</ul>
	{@render footer?.()}
</div>

<style>
	@layer bd.components {
		.panel {
			position: absolute;
			top: 100%;
			inset-inline: 0;
			z-index: 10;
			margin: var(--gap-xs) 0 0;
			max-height: var(--select-max-height);
			overflow-y: auto;
			background-color: var(--bg-main);
			border: var(--border-thin);
			border-radius: var(--radius-sharp);
			box-shadow: var(--shadow-flat);

			transform-origin: top center;
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);
		}

		.panel[data-closed] {
			visibility: hidden;
			max-height: 0;
			border-width: 0;
			opacity: 0;
			transform: translateY(calc(-1 * var(--space-3))) scale(0.97);
			pointer-events: none;
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop),
				visibility var(--duration-overlay) linear,
				max-height 0s linear var(--duration-overlay),
				border-width 0s linear var(--duration-overlay);
		}

		.list {
			display: flex;
			flex-direction: column;
			margin: 0;
			padding: 0;
			list-style: none;
		}
	}
</style>
