<script lang="ts">
	import { Table } from '#lib/primitives/table';
</script>

<Table.Root class="x-root" data-testid="root">
	<Table.Caption class="x-caption" data-testid="caption">Hours</Table.Caption>
	<Table.Header class="x-header" data-testid="header">
		<Table.Row class="x-row" data-testid="row-head">
			<Table.Head class="x-head" data-testid="head">Name</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body class="x-body" data-testid="body">
		<Table.Row class="x-row" data-testid="row" selected>
			<Table.Cell class="x-cell" data-testid="cell">Ada</Table.Cell>
		</Table.Row>
	</Table.Body>
	<Table.Footer class="x-footer" data-testid="footer">
		<Table.Row>
			<Table.Cell>1</Table.Cell>
		</Table.Row>
	</Table.Footer>
</Table.Root>
