<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Form from "../components/forms/OrderForm.svelte";
  import { slide } from "svelte/transition";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/orders.js";

  let showForm = false;

  let orderId;
  let orderName;
  let price;
  let selectedClient;
  let selectedVendor;
  let rush;

  let fetchOrders;
  let ordersData;
  let isMounted;

  let formTitle = "Add Order";
  let postURL;
  let isFormInvalid;

  let body;

  const clearFormInputs = () => {
    orderName = "";
    price = "";
    selectedClient = null;
    selectedVendor = null;
    rush = false;
  };

  const prepareBody = () => {
    body = {
      name: orderName,
      price: price,
      clientid: selectedClient,
      vendorid: selectedVendor,
      rush: rush,
    };
  };

  const fetchData = () => {
    if (isMounted) {
      fetchOrders = getData("http://localhost/doc-api/order/read");
      (async function () {
        ordersData = await fetchOrders;
      })();
    }
  };

  const handleKeydown = (e) => {
    if (e.key === "a" && e.altKey) {
      showForm = true;
    }
  };

  let submit = () => {
    if (isFormInvalid) return;
    prepareBody();

    if (isMounted) {
      submitData(postURL, body);
      showForm = false;
      fetchData();
    }
  };

  const handleRowClick = (e) => {
    switch (e.detail.target.name) {
      case "editOrderBtn":
        orderName = e.detail.row.name;
        orderId = e.detail.row.designid;
        price = e.detail.row.price;
        selectedClient = e.detail.row.clientid;
        selectedVendor = e.detail.row.vendorid;
        rush = e.detail.row.status == "Rush" ? true : false;
        formTitle = "Edit Order";
        showForm = true;
        postURL = "http://localhost/doc-api/order/update";
        break;

      case "statusChangeBtn":
        postURL = "http://localhost/doc-api/order/toggleStatus";
        submitData(postURL, { id: e.detail.row.designid });
        break;

      case "deleteOrderBtn":
        postURL = "http://localhost/doc-api/order/delete";
        submitData(postURL, { id: e.detail.row.designid });
        break;

      default:
        break;
    }

    fetchData();
  };

  const handleNewOrder = () => {
    postURL = "http://localhost/doc-api/order/create";
    clearFormInputs();
    formTitle = "Add Order";
    showForm = true;
  };

  onMount(() => {
    isMounted = true;
    fetchData();
    clearFormInputs();
  });

  onDestroy(() => {
    isMounted = false;
  });
</script>

<div>
  {#await fetchOrders}
    <Spinner />
  {/await}

  {#if !showForm}
    <div transition:slide="{{ duration: 100 }}">
      <Datatable
        draggable="true"
        title="Orders"
        rows="{ordersData}"
        columns="{columns}"
        process="local"
        on:row-click="{handleRowClick}"
        columnToCustomize="status"
        customizedTargetColor="{{ Pending: 'yellow', Rush: 'orange', Completed: 'green', Overdue: 'red' }}">
        <button
          class="text-sm bg-gray-300 border-none hover:bg-gray-400 text-gray-800
            font-semibold shadow py-2 px-4 rounded"
          on:click="{handleNewOrder}">
          Add new design
        </button>
      </Datatable>
    </div>
  {:else}
    <div>
      <Form
        bind:orderName
        bind:suggestedPrice="{price}"
        bind:selectedClient
        bind:selectedVendor
        bind:rush
        bind:isFormInvalid
        orderId="{orderId}"
        submit="{submit}"
        bind:showForm
        title="{formTitle}" />
    </div>
  {/if}
</div>
<svelte:window on:keydown="{handleKeydown}" />
