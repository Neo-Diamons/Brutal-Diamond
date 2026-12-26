<script lang="ts">
	import { Table, type TableRootProps, type TableSort } from '#lib/primitives/table';

	let {
		sort,
		onsort,
		regionLabel,
		width
	}: {
		sort?: TableSort;
		onsort?: (event: MouseEvent) => void;
		regionLabel?: TableRootProps['regionLabel'];
		width?: string;
	} = $props();
</script>

<div style:width>
	<Table.Root aria-label="Team" {regionLabel}>
		<Table.Header>
			<Table.Row>
				<Table.Head {sort} {onsort}>Name</Table.Head>
				<Table.Head align="end">Role</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			<Table.Row selected>
				<Table.Cell>Ada</Table.Cell>
				<Table.Cell align="end">Engineer</Table.Cell>
			</Table.Row>
			<Table.Row>
				<Table.Cell>Grace</Table.Cell>
				<Table.Cell align="end">Admiral</Table.Cell>
			</Table.Row>
		</Table.Body>
	</Table.Root>
</div>
