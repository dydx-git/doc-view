<script>
  import DataTable from "../components/datatable/DataTable.svelte";

  const handleRowClick = async (e) => {
    console.log(e.detail.row);
  };
</script>

<div class="container m-auto py-8">
  <div class="flex flex-wrap -mx-2 mb-8">
    <div class="w-full md:w-1/2 lg:w-1/4 px-2 mb-4">
      <DataTable
        title="Vendors"
        on:row-dblClick="{handleRowClick}"
        searchable="{false}"
        exportable="{false}"
        printable="{false}" />
    </div>
    <div class="w-full md:w-1/2 lg:w-1/4 px-2 mb-4">
      <div
        class="border h-12 text-sm text-grey-dark flex items-center justify-center">
        <p>full / half / quarter</p>
      </div>
    </div>
    <div class="w-full lg:w-1/2 px-2">
      <div
        class="border h-12 text-sm text-grey-dark flex items-center justify-center">
        <p>full / half</p>
      </div>
    </div>
  </div>
</div>
