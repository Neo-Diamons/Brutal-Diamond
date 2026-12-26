<script lang="ts">
	import { Table, type TableAlign, type TableSort } from '#lib/primitives/table';

	let {
		align = 'start',
		sort = 'none',
		onsort
	}: { align?: TableAlign; sort?: TableSort; onsort?: (event: MouseEvent) => void } = $props();
</script>

<Table.Root>
	<Table.Caption>Hours</Table.Caption>
	<Table.Header data-testid="header">
		<Table.Row>
			<Table.Head {align} {sort} {onsort}>Name</Table.Head>
			<Table.Head scope="row" data-testid="custom-scope">Custom</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body data-testid="body">
		<Table.Row data-testid="row">
			<Table.Cell {align} data-testid="cell">Ada</Table.Cell>
			<Table.Cell>42</Table.Cell>
		</Table.Row>
	</Table.Body>
	<Table.Footer data-testid="footer">
		<Table.Row>
			<Table.Head scope="row">Total</Table.Head>
			<Table.Cell>42</Table.Cell>
		</Table.Row>
	</Table.Footer>
</Table.Root>
