<script lang="ts">
	import Pagination from '#lib/primitives/pagination/Pagination.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); align-items: center">
	<Pagination aria-label="Many pages" page={10} pageCount={40} />
	<Pagination aria-label="More siblings" page={15} pageCount={40} siblingCount={2} />
	<Pagination aria-label="Boundary pages" page={20} pageCount={40} boundaryCount={2} />
	<Pagination
		aria-label="Current page only"
		page={20}
		pageCount={40}
		siblingCount={0}
		boundaryCount={0}
	/>
	<Pagination aria-label="With ellipsis" page={20} pageCount={40} showEllipsis />
</div>
