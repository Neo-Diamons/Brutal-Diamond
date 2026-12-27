<script lang="ts">
	import Pagination from '#lib/primitives/pagination/Pagination.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); align-items: center">
	<Pagination aria-label="First page" page={1} pageCount={10} />
	<Pagination aria-label="Last page" page={10} pageCount={10} />
	<Pagination aria-label="Disabled pages" page={2} pageCount={10} disabled />
</div>
