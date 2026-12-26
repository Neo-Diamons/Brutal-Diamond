<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	/** Size of an avatar. */
	export type AvatarSize = 'sm' | 'md' | 'lg';

	/**
	 * Props of `Avatar`, the picture of a person or an entity. Also accepts any `<span>` attribute.
	 *
	 * It shows the image at `src`, and falls back to the initials of `name` when there is no image or
	 * it fails to load.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Avatar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Avatar name="Ada Lovelace" src="/ada.png" />
	 * <Avatar name="Grace Hopper" size="lg" />
	 * <Avatar name="Acme" alt="Acme logo" />
	 * ```
	 */
	export type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
		/** URL of the picture. Without it, or when it fails to load, the initials of `name` are shown. */
		src?: string;
		/** Full name, used for the initials and as the accessible name unless `alt` is set. */
		name?: string;
		/** Accessible name of the avatar. Defaults to `name`. Without either, the avatar is decorative. */
		alt?: string;
		/** Size of the avatar. Defaults to `'md'`. */
		size?: AvatarSize;
	};
</script>

<script lang="ts">
	import { getInitials } from './initials';

	let { src, name, alt, size = 'md', class: className, ...rest }: AvatarProps = $props();

	let failedSrc = $state<string>();

	const label = $derived(alt ?? name);
	const showImage = $derived(Boolean(src) && failedSrc !== src);
	const initials = $derived(name ? getInitials(name) : '');
</script>

<span
	data-part="avatar"
	class={['avatar', size, { image: showImage }, className]}
	role={label ? 'img' : undefined}
	aria-label={label || undefined}
	aria-hidden={label ? undefined : 'true'}
	{...rest}
>
	{#if showImage}
		<img {src} alt="" onerror={() => (failedSrc = src)} />
	{:else}
		<span class="initials" aria-hidden="true">{initials || '?'}</span>
	{/if}
</span>

<style>
	@layer bd.components {
		.avatar {
			container-type: size;
			display: inline-flex;
			flex-shrink: 0;
			align-items: center;
			justify-content: center;
			overflow: hidden;
			border-radius: var(--avatar-radius, var(--radius));
			box-sizing: border-box;
			vertical-align: middle;
			background-color: var(--avatar-bg);
			background-clip: padding-box;
			color: var(--avatar-fg);
			border: var(--avatar-border);
			box-shadow: var(--avatar-shadow);
		}

		.image {
			border: var(--avatar-image-border);
		}

		.sm {
			width: var(--avatar-size-sm);
			height: var(--avatar-size-sm);
		}

		.md {
			width: var(--avatar-size-md);
			height: var(--avatar-size-md);
		}

		.lg {
			width: var(--avatar-size-lg);
			height: var(--avatar-size-lg);
		}

		.initials {
			font-family: var(--font-family);
			font-weight: var(--font-weight-bold);
			font-size: 40cqh;
			line-height: 1;
			letter-spacing: var(--tracking-wide);
			text-transform: uppercase;
			user-select: none;
		}

		img {
			display: block;
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}
</style>
