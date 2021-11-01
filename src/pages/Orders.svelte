<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Chip from "../components/Chip.svelte";
  import SimpleOrderForm from "../components/forms/OrderForm.svelte";
  import DetailedOrderForm from "../components/forms/DetailedOrderForm.svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import { appTheme } from "../stores/index";
  import columns from "../components/datatable/column-data/orders.js";
  import { generateUuid } from "../helpers/functions";

  let showForm = false;
  let Form;

  let allowDrag = false;
  let draggable = true;

  let orderId;
  let orderName;
  let price;
  let pctAmountPaid;
  let selectedClient;
  let selectedVendor;
  let selectedDate;
  let rush;
  let emailBody;
  let emailSubjectAddendum = "";

  let uuid;
  let attachedFileNames = [],
    uploadedFileNames = [];

  let updateInterval;

  export let numberOfOrders;

  let fetchOrdersResponse, fetchNumberOfOrdersTodayResponse;
  let ordersData;
  let isMounted;

  let formTitle = "Add Order";
  let postURL;

  let isFormInvalid;
  let disableActionButton = false;

  let body;

  let doUpdate;
  let lastFetchedOrdersDate;

  let chipMessage;
  let chipDuration = 200;
  let mildError,
    severeError,
    infoMsg,
    warnMsg,
    actionSuccess,
    internalSuccess = false;

  let formDataOnHold = [];

  $: if (
    uploadedFileNames.length > 0 &&
    formDataOnHold.length > 0
  ) {
    if (uploadedFileNames.length === attachedFileNames.length) {
      for (let i = 0; i < formDataOnHold.length; i++) {
        const data = formDataOnHold[i];
        console.log("data is now being sent");
        (async function () {
          const response = await submitData(data.postURL, data.body);
          if (response.ok) formDataOnHold.splice(i, 1);
          handleResponse(response, "Upload finished and design sent");
        })();
      }
    }
  }

  const clearFormInputs = () => {
    orderId = null;
    orderName = "";
    price = "";
    rush = false;
    emailSubjectAddendum = "";
    uuid = "";
    uploadedFileNames = [];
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
      pctAmountPaid: pctAmountPaid ? pctAmountPaid : null,
      rush: rush,
      emailBody: emailBody,
      emailSubjectAddendum: rush
        ? `${emailSubjectAddendum} - RUSH `
        : emailSubjectAddendum,
      id: orderId,
      uuid: uuid,
      attachmentNames: attachedFileNames,
    };
  };

  const updateLastFetchedOrdersDate = () => {
    const now = new Date();
    lastFetchedOrdersDate = `${now.getFullYear()}-${
      now.getMonth() + 1
    }-${now.getDate()} ${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
  };

  const fetchData = async () => {
    if (isMounted && !allowDrag) {
      fetchOrdersResponse = await submitData("https://test.dev/order/read", {
        date: lastFetchedOrdersDate,
        doUpdate: doUpdate,
      });

      if (fetchOrdersResponse.status != 204) {
        fetchNumberOfOrdersTodayResponse = getData(
          "https://test.dev/statistics/getTotalDesignsReceivedToday"
        );
        doUpdate = false;
        updateLastFetchedOrdersDate();
        [fetchNumberOfOrdersTodayResponse, fetchOrdersResponse] =
          await Promise.all([
            fetchNumberOfOrdersTodayResponse,
            fetchOrdersResponse,
          ]);
        numberOfOrders = await fetchNumberOfOrdersTodayResponse.json();
        ordersData = await fetchOrdersResponse.json();
      }
    }
  };

  const handleKeydown = (e) => {
    if (e.key === "Escape") {
      cancel();
    } else if ((e.key === "a" || e.key === "A" || e.key === ".") && e.altKey) {
      handleNewOrder(DetailedOrderForm);
    } else if (e.key === "r" && e.altKey) {
      doUpdate = true;
      fetchData();
    }
  };

  function handleResponse(response, msg = "Successfully added/edited") {
    disableActionButton = false;
    if (response.ok) {
      fetchData();
      chipMessage = msg;
      actionSuccess = true;
      showForm = false;
      clearFormInputs();
    } else {
      showForm = true;
      chipMessage = "Something went wrong. Please submit order again";
      mildError = true;
    }
  }

  const submit = async () => {
    if (isFormInvalid || disableActionButton) return;
    disableActionButton = true;
    prepareBody();
    if (isMounted) {
      if (uploadedFileNames.length !== attachedFileNames.length) {
        formDataOnHold.push({ postURL: postURL, body: body });
        infoMsg = true;
        chipMessage = "Uploading attachments...";
        showForm = false;
        return;
      }
      const response = await submitData(postURL, body);
      handleResponse(response);
    }
  };

  const cancel = () => {
    showForm = false;
    if (formTitle === "Edit Order") {
      clearFormInputs();
    }
  };

  const handleRowClick = (e) => {
    switch (e.detail.target.name) {
      case "editOrderBtn":
        disableActionButton = false;
        orderName = e.detail.row.name;
        orderId = e.detail.row.designid;
        price = e.detail.row.price;
        selectedClient = e.detail.row.clientid;
        selectedVendor = e.detail.row.vendorid;
        selectedDate = e.detail.row.date;
        pctAmountPaid = e.detail.row.pctpaid;
        rush = e.detail.row.statusInfo == "Rush" ? true : false;
        formTitle = "Edit Order";
        showForm = true;
        Form = SimpleOrderForm;
        postURL = "https://test.dev/order/update";
        doUpdate = true;
        break;

      case "statusChangeBtn":
        const statusType =
          e.detail.row.revisionCount > 0 ? "revision" : "design";
        postURL = `https://test.dev/order/toggleStatus/${statusType}`;
        doUpdate = true;
        (async () => {
          const response = await submitData(postURL, {
            id: e.detail.row.designid,
          });
          if (response.ok) {
            chipMessage = "Status updated";
            actionSuccess = true;
            fetchData();
          }
        })();

        break;

      case "deleteOrderBtn":
        const shouldDelete = confirm(
          `Are you sure you want to delete: ${e.detail.row.name}`
        );
        if (!shouldDelete) {
          return false;
        }
        postURL = "https://test.dev/order/delete";
        doUpdate = true;
        (async () => {
          const response = await submitData(postURL, {
            id: e.detail.row.designid,
          });
          if (response.ok) {
            chipMessage = "Successfully deleted";
            warnMsg = true;
            fetchData();
          }
        })();

        break;

      default:
        break;
    }
  };

  const handleNewOrder = (selectedForm) => {
    formTitle = "Add Order";
    Form = selectedForm;
    showForm = true;
    postURL =
      Form === SimpleOrderForm
        ? "https://test.dev/order/create"
        : "https://test.dev/order/createAndEmail";
    disableActionButton = false;
    uuid = generateUuid();
  };

  onMount(() => {
    isMounted = true;
    doUpdate = true;
    updateLastFetchedOrdersDate();
    fetchData();
    clearFormInputs();
    updateInterval = setInterval(fetchData, 5000);
  });

  onDestroy(() => {
    isMounted = false;
  });

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      fetchData();
      updateInterval = setInterval(fetchData, 5000);
    } else {
      clearInterval(updateInterval);
    }
  });

  $: if (!allowDrag) {
    fetchData();
  }
</script>

<div>
  {#await fetchOrdersResponse && fetchNumberOfOrdersTodayResponse}
    <Spinner />
  {/await}

  <Chip
    bind:mildError
    bind:severeError
    bind:internalSuccess
    bind:actionSuccess
    bind:warnMsg
    bind:infoMsg
    bind:duration="{chipDuration}">{chipMessage}</Chip>

  <div class:show="{!showForm}" class:hide="{showForm}">
    <Datatable
      bind:allowDrag
      draggable="{draggable}"
      title="Orders"
      rows="{ordersData}"
      columns="{columns}"
      process="local"
      hidden="{showForm}"
      on:row-click="{handleRowClick}"
      columnToCustomize="status"
      customizedTargetColor="{{
        Pending: { light: 'yellow', dark: 'darkOrange' },
        Rush: { light: 'orange', dark: 'darkRed' },
        Completed: { light: 'green', dark: 'teal' },
        Overdue: { light: 'red', dark: 'rose' },
        Revision: { light: 'teal', dark: 'indigo' },
      }}">
      <p slot="info" class="dark:text-truegray-50">
        We received
        <span
          class="text-green-500"
          class:loading="{'calculating' === numberOfOrders}"
          >{numberOfOrders}</span>
        orders today.
      </p>
      <div slot="action-button">
        <a href="/all-orders">
          <button class="border-none rounded-l">
            <img
              class="h-10 w-10"
              src="/img/icons/{$appTheme}/all-orders.svg"
              alt="" />
          </button>
        </a>
        <button class="border-none rounded-l" on:click="{() => {
          doUpdate = true;
          fetchData();
        }}">
          <img
            class="h-10 w-10"
            src="/img/icons/{$appTheme}/refresh.svg"
            alt="" />
        </button>
        <button
          class="border-none rounded-l"
          on:click="{() => {
            allowDrag = !allowDrag;
          }}">
          <img
            class="h-10 w-10"
            src="/img/icons/{$appTheme}/vertical{allowDrag ? '-red' : ''}.svg"
            alt="" />
        </button>
        <button
          class="border-none rounded-l"
          on:click="{() => handleNewOrder(SimpleOrderForm)}">
          <img class="h-10 w-10" src="/img/icons/{$appTheme}/plus.svg" alt="" />
        </button>
        <button
          class="border-none rounded-r"
          on:click="{() => handleNewOrder(DetailedOrderForm)}">
          <img
            class="h-10 w-10"
            src="/img/icons/{$appTheme}/attach.png"
            alt="" />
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
        bind:selectedDate
        bind:pctAmountPaid
        bind:disableActionButton
        bind:emailBody
        bind:emailSubjectAddendum
        bind:uuid
        bind:attachedFileNames
        bind:uploadedFileNames
        orderId="{orderId}"
        submit="{submit}"
        cancel="{cancel}"
        bind:showForm
        title="{formTitle}" />
    </div>
  {/if}
</div>
<svelte:window
  on:keydown="{handleKeydown}"
  class="text-orange-900 bg-teal-200 dark:bg-indigo-700 text-gray-400 text-orange-500 dark:text-orange-300 bg-red-200 bg-red-300 bg-red-400 bg-red-500 bg-red-600 bg-red-700 bg-red-800 text-red-600 dark:text-darkOrange-300 text-teal-900 dark:text-indigo-300 dark:text-darkRed-300 dark:text-teal-300 text-amber-900 dark:text-indigo-300 dark:text-rose-300 dark:bg-darkOrange-700 dark:bg-truegray-700 dark:bg-darkRed-700 dark:bg-teal-700 dark:bg-rose-700 bg-orange-200 text-yellow-900 bg-yellow-200 text-green-900 text-red-400 bg-red-100 bg-green-100 text-green-400 text-yellow-400 bg-yellow-100 bg-green-200 text-red-900 bg-red-200 bg-gray-400 bg-gray-300" />

<style>
  .hide {
    position: absolute;
    opacity: 0;
    display: none;
  }

  .show {
    position: static;
    opacity: 1;
    display: block;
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
