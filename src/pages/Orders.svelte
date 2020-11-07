<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Form from "../components/forms/OrderForm.svelte";
  import { linear } from "svelte/easing";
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
  let selectedDate;
  let rush;

  let clientsData;
  let vendorsData;
  let pricesData;
  let numberOfOrders = "[calculating...]";

  let allPromises;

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
      date:
        typeof selectedDate !== "undefined"
          ? selectedDate.toLocaleString("en-US", { timeZone: "Asia/Karachi" })
          : null,
      rush: rush,
      id: orderId,
    };
  };

  const fetchData = () => {
    if (isMounted) {
      let fetchClients = getData("https://doc-api.test/entity/read/client");
      let fetchVendors = getData("https://doc-api.test/entity/read/vendor");
      let fetchPrices = getData("https://doc-api.test/client/price");
      let fetchOrders = getData("https://doc-api.test/order/read");
      let fetchNumberOfOrdersToday = getData(
        "https://doc-api.test/statistics/getTotalDesignsReceivedToday"
      );

      allPromises = Promise.all([
        fetchClients,
        fetchVendors,
        fetchPrices,
        fetchOrders,
        fetchNumberOfOrdersToday,
      ]);

      (async function () {
        ordersData = await fetchOrders;
        clientsData = await fetchClients;
        vendorsData = await fetchVendors;
        pricesData = await fetchPrices;
        numberOfOrders = await fetchNumberOfOrdersToday;
      })();
    }
  };

  const handleKeydown = (e) => {
    if (e.key === "a" && e.altKey) {
      showForm = true;
    }
  };

  let submit = async () => {
    if (isFormInvalid) return;
    prepareBody();
    if (isMounted) {
      const isDataSubmitted = await submitData(postURL, body);

      if (isDataSubmitted) {
        reloadTable();
        showForm = false;
        clearFormInputs();
      }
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
        const timestamp = parseInt(Date.parse(e.detail.row.date));
        selectedDate = new Date(timestamp);
        rush = e.detail.row.statusInfo == "Rush" ? true : false;
        formTitle = "Edit Order";
        showForm = true;
        postURL = "https://doc-api.test/order/update";
        break;

      case "statusChangeBtn":
        postURL = "https://doc-api.test/order/toggleStatus";
        submitData(postURL, { id: e.detail.row.designid });
        reloadTable();
        break;

      case "deleteOrderBtn":
        postURL = "https://doc-api.test/order/delete";
        submitData(postURL, { id: e.detail.row.designid });
        reloadTable();
        break;

      default:
        break;
    }
  };

  const handleNewOrder = () => {
    postURL = "https://doc-api.test/order/create";
    clearFormInputs();
    formTitle = "Add Order";
    showForm = true;
  };

  const reloadTable = () => {
    let fetchOrders = getData("https://doc-api.test/order/read");
    let fetchNumberOfOrdersToday = getData(
      "https://doc-api.test/statistics/getTotalDesignsReceivedToday"
    );

    (async function () {
      ordersData = await fetchOrders;
      numberOfOrders = await fetchNumberOfOrdersToday;
    })();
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
  {#await allPromises}
    <Spinner />
  {/await}

  {#if !showForm}
    <div
      in:slide="{{ y: -300, easing: linear, duration: 100 }}"
      out:slide="{{ y: 1000, duration: 500 }}">
      <Datatable
        draggable="true"
        title="Orders"
        rows="{ordersData}"
        columns="{columns}"
        process="local"
        on:row-click="{handleRowClick}"
        columnToCustomize="status"
        customizedTargetColor="{{ Pending: 'yellow', Rush: 'orange', Completed: 'green', Overdue: 'red' }}">
        <p slot="info">
          We received
          <span class="text-green-500">{numberOfOrders}</span>
          orders today.
        </p>
        <button
          slot="action-button"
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
        bind:selectedDate
        clientsData="{clientsData}"
        pricesData="{pricesData}"
        vendorsData="{vendorsData}"
        orderId="{orderId}"
        submit="{submit}"
        bind:showForm
        title="{formTitle}" />
    </div>
  {/if}
</div>
<svelte:window
  on:keydown="{handleKeydown}"
  class="text-orange-900 bg-orange-200 text-yellow-900 bg-yellow-200 text-green-900 bg-green-200 text-red-900 bg-red-200 bg-gray-400 bg-gray-300" />
