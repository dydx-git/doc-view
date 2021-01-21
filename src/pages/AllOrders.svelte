<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import { getData } from "../services/fetchData.js";
  import Spinner from "../components/Spinner.svelte";
  import columns from "../components/datatable/column-data/all-orders.js";

  let fetchOrdersResponse;
  let ordersData;
  let isMounted;

  const perPage = [50, 1000, 3000, 5000, 7000];

  const fetchData = async () => {
    if (isMounted) {
      fetchOrdersResponse = getData("https://doc-api.test/order/read/all");
      [fetchOrdersResponse] = await Promise.all([fetchOrdersResponse]);
      ordersData = await fetchOrdersResponse.json();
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

{#await fetchOrdersResponse}
  <Spinner />
{/await}
<div>
  <Datatable
    rows="{ordersData}"
    title="All Orders"
    columns="{columns}"
    process="local"
    perPage="{perPage}" />
</div>
