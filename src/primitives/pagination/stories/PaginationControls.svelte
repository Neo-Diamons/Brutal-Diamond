<script lang="ts">
	import Pagination from '#lib/primitives/pagination/Pagination.svelte';

	import type { ComponentProps } from 'svelte';

	let { onpagechange }: ComponentProps<typeof Pagination> = $props();
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); align-items: center">
	<Pagination aria-label="First and last" page={20} pageCount={40} showFirstLast />
	<Pagination
		aria-label="Skip pages"
		page={20}
		pageCount={100}
		skip={10}
		showFirstLast
		{onpagechange}
	/>
	<Pagination aria-label="Without previous and next" page={1} pageCount={10} showPrevNext={false} />
</div>
