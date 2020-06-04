<script>
  import { onMount } from "svelte";
  import Tailwindcss from "../components/Tailwindcss.svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import { Circle2 } from "svelte-loading-spinners";
  import Form from "../components/forms/OrderForm.svelte";
  import { slide } from "svelte/transition";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/orders.js";

  let showEditForm = false;

  let orderName;
  let price;
  let selectedClient = { value: "", label: "Select Client" };
  let selectedVendor = { value: "", label: "Select Vendor" };
  let rush;
  let fetchOrders;

  let ordersData;

  let body = {
    name: orderName,
    price: price,
    clientid: selectedClient.value,
    vendorid: selectedClient.value,
    rush: rush
  };

  const fetchData = () => {
    fetchOrders = getData("http://localhost/doc-api/order/read");
    (async function() {
      ordersData = await fetchOrders;
    })();
  };

  onMount(() => {
    fetchData();
  });

  const handleKeydown = e => {
    if (e.key === "a" && e.altKey) {
      showEditForm = true;
    }
  };

  let submit = () => {
    submitData("http://localhost/doc-api/order/read", body);
    showEditForm = false;
  };

  const handleRowClick = e => {
    if (e.detail.target.name === "editOrderBtn") {
      orderName = e.detail.row.name;
      price = e.detail.row.price;
      selectedClient = {
        value: e.detail.row.clientid,
        label: e.detail.row.clientname
      };
      selectedVendor = {
        value: e.detail.row.vendorid,
        label: e.detail.row.vendorname
      };
      showEditForm = true;
    }
    if (e.detail.target.name === "statusChangeBtn") fetchData();
  };
</script>

<Tailwindcss />

<div>
  {#await fetchOrders}
    <div class="flex flex-wrap absolute top-2 right-0">
      <div class="px-4 py-10 m-2">
        <Circle2 />
      </div>
    </div>
  {:then data}

  {:catch error}
    <p>An error occurred!</p>
  {/await}

  {#if !showEditForm}
    <div transition:slide="{{ duration: 100 }}">
      <Datatable
        rows="{ordersData}"
        title="Orders"
        {columns}
        process="local"
        on:row-click="{handleRowClick}"
        columnToCustomize="status"
        customizedTargetColor="{{ Pending: 'yellow', Rush: 'orange', Completed: 'green', Overdue: 'red' }}"
        ,
      />
    </div>
  {:else}
    <div transition:slide="{{ duration: 100 }}">
      <Form
        bind:orderName
        bind:price
        bind:selectedClient
        bind:selectedVendor
        bind:rush
        {submit}
        bind:showForm="{showEditForm}"
        title="Edit Order"
      />
    </div>
  {/if}
</div>
<svelte:window on:keydown="{handleKeydown}" />
