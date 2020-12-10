<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Chip from "../components/Chip.svelte";
  import Form from "../components/forms/OrderForm.svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/orders.js";

  let showForm = false;

  let allowDrag = false;
  let draggable = true;

  let orderId;
  let orderName;
  let price;
  let selectedClient;
  let selectedVendor;
  let selectedDate;
  let rush;

  let numberOfOrders = "calculating";

  let allPromises;

  let ordersData;
  let isMounted;

  let formTitle = "Add Order";
  let postURL;
  let isFormInvalid;

  let body;

  const pushSuccessNotification = (text) => {};

  const clearFormInputs = () => {
    orderId = null;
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
      let fetchOrders = getData("https://doc-api.test/order/read");
      let fetchNumberOfOrdersToday = getData(
        "https://doc-api.test/statistics/getTotalDesignsReceivedToday"
      );

      allPromises = Promise.all([fetchOrders, fetchNumberOfOrdersToday]);

      (async function () {
        ordersData = await fetchOrders;
        numberOfOrders = await fetchNumberOfOrdersToday;
      })();
    }
  };

  const handleKeydown = (e) => {
    if ((e.key === "a" || e.key === ".") && e.altKey) {
      handleNewOrder();
    }
    if (e.key === "r" && e.altKey) {
      reloadTable();
    }
  };

  let submit = async () => {
    if (isFormInvalid) return;
    prepareBody();
    if (isMounted) {
      const isDataSubmitted = await submitData(postURL, body);
      if (Boolean(isDataSubmitted)) {
        pushSuccessNotification("Successfully added/edited");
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
        selectedDate = timestamp;
        rush = e.detail.row.statusInfo == "Rush" ? true : false;
        formTitle = "Edit Order";
        showForm = true;
        postURL = "https://doc-api.test/order/update";
        break;

      case "statusChangeBtn":
        postURL = "https://doc-api.test/order/toggleStatus";
        (async () => {
          const isDataSubmitted = await submitData(postURL, {
            id: e.detail.row.designid,
          });
          if (Boolean(isDataSubmitted)) {
            pushSuccessNotification("Status updated");
            reloadTable();
          }
        })();

        break;

      case "deleteOrderBtn":
        postURL = "https://doc-api.test/order/delete";
        (async () => {
          const isDataSubmitted = await submitData(postURL, {
            id: e.detail.row.designid,
          });
          if (Boolean(isDataSubmitted)) {
            pushSuccessNotification("Successfully deleted");
            reloadTable();
          }
        })();

        break;

      default:
        break;
    }
  };

  const handleNewOrder = () => {
    formTitle = "Add Order";
    showForm = true;
    postURL = "https://doc-api.test/order/create";
  };

  const reloadTable = () => {
    let fetchOrders = getData("https://doc-api.test/order/read");
    let fetchNumberOfOrdersToday = getData(
      "https://doc-api.test/statistics/getTotalDesignsReceivedToday"
    );

    allPromises = Promise.all([fetchOrders, fetchNumberOfOrdersToday]);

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

  <Chip mildError="true">This is a custom error</Chip>

  <div class:show="{!showForm}" class:hide="{showForm}">
    <Datatable
      bind:allowDrag
      draggable="{draggable}"
      title="Orders"
      rows="{ordersData}"
      columns="{columns}"
      process="local"
      on:row-click="{handleRowClick}"
      columnToCustomize="status"
      customizedTargetColor="{{ Pending: 'yellow', Rush: 'orange', Completed: 'green', Overdue: 'red' }}">
      <p slot="info">
        We received
        <span
          class="text-green-500"
          class:loading="{'calculating' === numberOfOrders}">{numberOfOrders}</span>
        orders today.
      </p>
      <div slot="action-button">
        <button class="border-none px-1 rounded-l" on:click="{reloadTable}">
          <img class="h-10 w-10" src="/img/icons/refresh.svg" alt="" />
        </button>
        <button
          class="border-none px-1 rounded-l"
          on:click="{() => {
            allowDrag = !allowDrag;
          }}">
          <img
            class="h-10 w-10"
            src="/img/icons/vertical{allowDrag ? '-red' : ''}.svg"
            alt="" />
        </button>
        <button class="border-none rounded-r" on:click="{handleNewOrder}">
          <img class="h-10 w-10" src="/img/icons/plus.svg" alt="" />
        </button>
      </div>
    </Datatable>
  </div>
  {#if showForm}
    <div class="form">
      <Form
        bind:orderName
        bind:suggestedPrice="{price}"
        bind:selectedClient
        bind:selectedVendor
        bind:rush
        bind:isFormInvalid
        bind:timestamp="{selectedDate}"
        orderId="{orderId}"
        submit="{submit}"
        bind:showForm
        title="{formTitle}" />
    </div>
  {/if}
</div>
<svelte:window
  on:keydown="{handleKeydown}"
  class="text-orange-900 bg-orange-200 text-yellow-900 bg-yellow-200 text-green-900 text-red-400 bg-red-100 bg-green-100 text-green-400 text-yellow-400 bg-yellow-100 bg-green-200 text-red-900 bg-red-200 bg-gray-400 bg-gray-300" />

<style>
  .hide {
    position: absolute;
    opacity: 0;
  }

  .show {
    position: static;
    opacity: 1;
  }

  .form {
    opacity: 0;
    animation: fadeInUp 0.5s ease 0s forwards;
  }

  /* defines the animation */
  @keyframes fadeInUp {
    from {
      opacity: 0;
      -webkit-transform: translate3d(0, 50%, 0);
      transform: translate3d(0, 50%, 0);
    }

    to {
      opacity: 1;
      -webkit-transform: none;
      transform: none;
    }
  }
</style>
