<script>
  import { onMount, onDestroy } from "svelte";
  import Tailwindcss from "../components/Tailwindcss.svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import { Circle2 } from "svelte-loading-spinners";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/all-orders.js";

  let fetchOrders;
  let ordersData;
  let isMounted;

  const perPage = [50, 1000, 3000, 5000, 7000];

  const fetchData = () => {
    if (isMounted) {
      fetchOrders = getData("http://localhost/doc-api/order/read/all");
      (async function() {
        ordersData = await fetchOrders;
      })();
    }
  };

  onMount(() => {
    isMounted = true;
    fetchData();
  });

  onDestroy(() => {
    isMounted = false;
  });
</script>

{#await fetchOrders}
  <div class="flex flex-wrap absolute top-2 right-0">
    <div class="px-4 py-10 m-2">
      <Circle2 />
    </div>
  </div>
{:then}

{/await}
<div>
  <Datatable
    rows="{ordersData}"
    title="All Orders"
    {columns}
    process="local"
    {perPage}
  />
</div>
