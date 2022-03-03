<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Chip from "../components/Chip.svelte";
  import SimpleOrderForm from "../components/forms/OrderForm.svelte";
  import DetailedOrderForm from "../components/forms/DetailedOrderForm.svelte";
  import SendForm from "../components/forms/BackwardSendOrderForm.svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import { appTheme } from "../stores/index";
  import columns from "../components/datatable/column-data/orders.js";
  import { generateUuid } from "../helpers/functions";
  import BackwardSendOrderForm from "../components/forms/BackwardSendOrderForm.svelte";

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
  let rush, superRush;
  let isDesignFromServer;
  let orderStatus;
  let emailBody;
  let emergencyMode;
  let emailSubjectAddendum = "";

  let isPPTPrice;

  let uuid, bwdThreadId;
  let attachedFileNames = [],
    uploadedFileNames = [];

  let isOrderFetchedFromServer = false;

  let updateInterval;

  const now = new Date().getHours();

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

  let hasPreviousAttachmentBeenUploaded = true;

  $: isFormReady =
    Form !== DetailedOrderForm ||
    (Form === DetailedOrderForm && hasPreviousAttachmentBeenUploaded);

  let chipMessage;
  let chipDuration = 200;
  let mildError,
    severeError,
    infoMsg,
    warnMsg,
    actionSuccess,
    internalSuccess = false;

  let formDataOnHold = [];

  let bwdEmailData;
  let bwdEmailSubject,
    clientName,
    clientEmail = [],
    isClientDefaulter = false,
    bwdOrderAttachmentNames = {};

  let selectedCompany;

  $: if (formDataOnHold.length > 0) {
    for (let i = 0; i < formDataOnHold.length; i++) {
      const data = formDataOnHold[i];
      console.log("data is now being sent");
      hasPreviousAttachmentBeenUploaded = true;
      (async function () {
        const response = await submitData(data.postURL, data.body);
        if (response.ok) formDataOnHold.splice(i, 1);
        handleResponse(response, "Upload finished and design sent");
      })();
    }
  }

  $: if (showForm && !isFormReady) {
    chipMessage =
      "Previous order is currently uploading. Please wait a few seconds.";
    warnMsg = true;
  }
  $: if (uuid && uuid.split("-").length - 1 == 4) {
    isOrderFetchedFromServer = false;
  } else {
    isOrderFetchedFromServer = true;
  }

  const clearFormInputs = () => {
    if (!showForm) {
      orderName = "";
      price = "";
      orderId = null;
      rush = false;
      superRush = false;
      emailBody = "Loading";
      bwdEmailSubject = "Loading";
      clientName = "Loading";
      clientEmail = [];
      bwdOrderAttachmentNames = {};
      selectedVendor = null;
      isClientDefaulter = false;
    }
    orderId = null;
    emailSubjectAddendum = "";
    uuid = "";
    bwdThreadId = "";
    selectedCompany = null;
    uploadedFileNames = [];
    isOrderFetchedFromServer = false;
  };

  const prepareBody = () => {
    body = {
      name: orderName,
      price: price,
      clientid:
        Form === BackwardSendOrderForm ? bwdEmailData.clientid : selectedClient,
      vendorid: selectedVendor,
      date:
        typeof selectedDate !== "undefined"
          ? selectedDate.toLocaleString("en-US", { timeZone: "Asia/Karachi" })
          : null,
      pctAmountPaid: pctAmountPaid ? pctAmountPaid : null,
      rush: rush,
      superRush: superRush,
      emailBody: emailBody === "Loading" ? "" : emailBody,
      emailSubjectAddendum: rush
        ? `${emailSubjectAddendum} - RUSH `
        : emailSubjectAddendum,
      id: orderId,
      uuid: uuid,
      bwd_threadid: bwdThreadId,
      attachmentNames: attachedFileNames,
      bwdAttachmentNames: bwdOrderAttachmentNames,
      emailSubject: bwdEmailSubject,
      clientEmails: clientEmail,
      isOrderFetchedFromServer: isOrderFetchedFromServer,
      companyid: selectedCompany,
      isPPTPrice: isPPTPrice,
    };
  };

  const updateLastFetchedOrdersDate = () => {
    const now = new Date();
    lastFetchedOrdersDate = `${now.getFullYear()}-${
      now.getMonth() + 1
    }-${now.getDate()} ${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
  };

  const fetchData = async () => {
    if (isMounted && !allowDrag && !showForm) {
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
    if ((isFormInvalid || disableActionButton) && Form != SendForm) return;
    if (Form == BackwardSendOrderForm && isClientDefaulter) {
      const shouldSend = confirm(
        `This client has previously pending invoices. Are you sure you'd like to send them their design?`
      );
      if (!shouldSend) {
        cancel();
        return false;
      }
    }
    disableActionButton = true;
    prepareBody();
    if (isMounted) {
      const response = await submitData(postURL, body);
      if (Form === BackwardSendOrderForm) {
        handleResponse(response, "Design sent successfully");
        return;
      }
      let errMsg = "Successfully added/edited";
      if (
        Form == DetailedOrderForm &&
        (!bwdThreadId || !uuid || !isOrderFetchedFromServer)
      )
        errMsg = "Design not available for backward send";
      handleResponse(response, errMsg);
    }
  };

  const markDesignCompleted = () => {
    postURL = `https://test.dev/order/markDesignComplete`;
    doUpdate = true;
    (async () => {
      const response = await submitData(postURL, {
        id: orderId,
      });
      if (response.ok) {
        showForm = false;
        clearFormInputs();
        chipMessage = "Status updated";
        actionSuccess = true;
        fetchData();
      }
    })();
  };

  function cancel() {
    showForm = false;
    if (formTitle === "Edit Order") {
      clearFormInputs();
    }
    uploadedFileNames = [];
    selectedCompany = null;
  }

  const handleRowClick = (e) => {
    let elementName = e.detail.target.name;
    if (!elementName) {
      elementName = e.detail.target.getAttribute("name");
    }
    switch (elementName) {
      case "editOrderBtn":
        disableActionButton = false;
        orderName = e.detail.row.name;
        orderId = e.detail.row.designid;
        price = e.detail.row.price;
        selectedClient = e.detail.row.clientid;
        selectedVendor = e.detail.row.vendorid;
        selectedDate = e.detail.row.date;
        pctAmountPaid = e.detail.row.pctpaid;
        superRush = e.detail.row.statusInfo == "Super Rush" ? true : false;
        rush = e.detail.row.statusInfo == "Rush" || superRush ? true : false;
        formTitle = "Edit Order";
        showForm = true;
        Form = SimpleOrderForm;
        isDesignFromServer = e.detail.row.fwdsent != -1;
        orderStatus = e.detail.row.statusDesc;
        postURL = "https://test.dev/order/update";
        doUpdate = true;
        break;

      case "statusChangeBtn":
        if (e.detail.row.statusInfo === "Send") {
          Form = SendForm;
          clearFormInputs();
          showForm = true;
          postURL = "https://test.dev/order/getDesignBackwardEmailContent";
          orderId = e.detail.row.designid;
          (async () => {
            const response = await getData(`${postURL}/${orderId}`);
            if (response.ok) {
              bwdEmailData = await response.json();

              emailBody = bwdEmailData.emailBody;
              bwdEmailSubject = bwdEmailData.emailSubject;
              clientName = bwdEmailData.clientname;
              clientEmail = bwdEmailData.email;
              isClientDefaulter = bwdEmailData.isClientDefaulter;
              bwdOrderAttachmentNames = bwdEmailData.attachmentNames;
              uuid = bwdEmailData.fwd_threadid;
              bwdThreadId = bwdEmailData.bwd_threadId;
              orderName = bwdEmailData.name;
              emergencyMode = bwdEmailData.emergencymode == 1 ? true : false;
              postURL = "https://test.dev/order/markCompleteAndEmail";
            } else {
              chipMessage =
                "Something went wrong. Try again after cache downloads the attachments";
              mildError = true;
              return;
            }
          })();
          break;
        }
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

<svelte:head>
  <title>Orders</title>
</svelte:head>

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

  <div
    class:show="{!(showForm && isFormReady)}"
    class:hide="{showForm && isFormReady}">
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
        Pending: {
          light: 'yellow',
          dark: 'darkOrange',
          icon: `<path fill="none" d="M4.68,13.716v-0.169H4.554C4.592,13.605,4.639,13.658,4.68,13.716z M11.931,6.465
            c-0.307-0.087-0.623,0.106-0.706,0.432l-1.389,5.484c-0.901,0.084-1.609,0.833-1.609,1.757c0,0.979,0.793,1.773,1.773,1.773
            c0.979,0,1.773-0.794,1.773-1.773c0-0.624-0.324-1.171-0.812-1.486l1.377-5.439C12.422,6.887,12.239,6.552,11.931,6.465z
            M10.591,14.729H9.408v-1.182h1.183V14.729z M15.32,13.716c0.04-0.058,0.087-0.11,0.126-0.169H15.32V13.716z M10,3.497
            c-3.592,0-6.503,2.911-6.503,6.503H4.68c0-2.938,2.382-5.32,5.32-5.32s5.32,2.382,5.32,5.32h1.182
            C16.502,6.408,13.591,3.497,10,3.497z M10,0.542c-5.224,0-9.458,4.234-9.458,9.458c0,5.224,4.234,9.458,9.458,9.458
            c5.224,0,9.458-4.234,9.458-9.458C19.458,4.776,15.224,0.542,10,0.542z M15.32,16.335v0.167h-0.212
            c-1.407,1.107-3.179,1.773-5.108,1.773c-1.93,0-3.701-0.666-5.108-1.773H4.68v-0.167C2.874,14.816,1.724,12.543,1.724,10
            c0-4.571,3.706-8.276,8.276-8.276c4.57,0,8.275,3.706,8.275,8.276C18.275,12.543,17.126,14.816,15.32,16.335z"></path>`,
          name: 'statusChangeBtn',
        },
        Rush: {
          light: 'orange',
          dark: 'darkRed',
          icon: `<path fill="none" d="M4.68,13.716v-0.169H4.554C4.592,13.605,4.639,13.658,4.68,13.716z M11.931,6.465
            c-0.307-0.087-0.623,0.106-0.706,0.432l-1.389,5.484c-0.901,0.084-1.609,0.833-1.609,1.757c0,0.979,0.793,1.773,1.773,1.773
            c0.979,0,1.773-0.794,1.773-1.773c0-0.624-0.324-1.171-0.812-1.486l1.377-5.439C12.422,6.887,12.239,6.552,11.931,6.465z
            M10.591,14.729H9.408v-1.182h1.183V14.729z M15.32,13.716c0.04-0.058,0.087-0.11,0.126-0.169H15.32V13.716z M10,3.497
            c-3.592,0-6.503,2.911-6.503,6.503H4.68c0-2.938,2.382-5.32,5.32-5.32s5.32,2.382,5.32,5.32h1.182
            C16.502,6.408,13.591,3.497,10,3.497z M10,0.542c-5.224,0-9.458,4.234-9.458,9.458c0,5.224,4.234,9.458,9.458,9.458
            c5.224,0,9.458-4.234,9.458-9.458C19.458,4.776,15.224,0.542,10,0.542z M15.32,16.335v0.167h-0.212
            c-1.407,1.107-3.179,1.773-5.108,1.773c-1.93,0-3.701-0.666-5.108-1.773H4.68v-0.167C2.874,14.816,1.724,12.543,1.724,10
            c0-4.571,3.706-8.276,8.276-8.276c4.57,0,8.275,3.706,8.275,8.276C18.275,12.543,17.126,14.816,15.32,16.335z"></path>`,
          name: 'statusChangeBtn',
        },
        'Super Rush': {
          light: 'yellow',
          dark: 'purple',
          icon: `<svg xmlns="http://www.w3.org/2000/svg" height="19" width="19" class="mr-1">
              <g fill="none" fill-rule="evenodd">
                <g fill="#ffffff" stroke="#ff0000" stroke-width=".5">
                    <circle class="circle-3" cx="9.68225" cy="9.64925" fill-opacity=".75" r="7.5" />
                    <circle class="circle-4" cx="9.68225" cy="9.64925" r="5.1375" />
                </g>
              </g>
          </svg>`,
          name: 'statusChangeBtn',
          customSvgFormat: true,
        },
        Completed: {
          light: 'green',
          dark: 'teal',
          icon: `<path fill="none" d="M7.197,16.963H7.195c-0.204,0-0.399-0.083-0.544-0.227l-6.039-6.082c-0.3-0.302-0.297-0.788,0.003-1.087
							C0.919,9.266,1.404,9.269,1.702,9.57l5.495,5.536L18.221,4.083c0.301-0.301,0.787-0.301,1.087,0c0.301,0.3,0.301,0.787,0,1.087
							L7.741,16.738C7.596,16.882,7.401,16.963,7.197,16.963z"></path>`,
          name: 'statusChangeBtn',
        },
        Overdue: {
          light: 'red',
          dark: 'rose',
          icon: `<path d="M15.684,16.959L10.879,8.52c0.886-0.343,1.517-1.193,1.517-2.186c0-1.296-1.076-2.323-2.396-2.323S7.604,5.037,7.604,6.333c0,0.993,0.63,1.843,1.517,
          2.186l-4.818,8.439c-0.189,0.311,0.038,0.708,0.412,0.708h10.558C15.645,17.667,15.871,17.27,15.684,16.959 M8.562,6.333c0-0.778,0.645-1.382,1.438-1.382s1.438,0.604,
          1.438,1.382c0,0.779-0.645,1.412-1.438,1.412S8.562,7.113,8.562,6.333 M5.55,16.726L10,8.91l4.435,7.815H5.55z M15.285,9.62c1.26-2.046,1.26-4.525,0-6.572c-0.138-0.223-0.064-0.512,
          0.162-0.646c0.227-0.134,0.521-0.063,0.658,0.16c1.443,2.346,1.443,5.2,0,7.546c-0.236,0.382-0.641,0.17-0.658,0.159C15.221,10.131,15.147,9.842,15.285,9.62 M13.395,8.008c0.475-1.063,
          0.475-2.286,0-3.349c-0.106-0.238,0.004-0.515,0.246-0.62c0.242-0.104,0.525,0.004,0.632,0.242c0.583,1.305,0.583,2.801,0,4.106c-0.214,0.479-0.747,0.192-0.632,0.242C13.398,8.523,13.288,
          8.247,13.395,8.008 M3.895,10.107c-1.444-2.346-1.444-5.2,0-7.546c0.137-0.223,0.431-0.294,0.658-0.16c0.226,0.135,0.299,0.424,0.162,0.646c-1.26,2.047-1.26,4.525,0,6.572c0.137,0.223,0.064,
          0.512-0.162,0.646C4.535,10.277,4.131,10.489,3.895,10.107 M5.728,8.387c-0.583-1.305-0.583-2.801,0-4.106c0.106-0.238,0.39-0.346,0.631-0.242c0.242,0.105,0.353,0.382,0.247,0.62c-0.475,1.063-0.475,
          2.286,0,3.349c0.106,0.238-0.004,0.515-0.247,0.62c-0.062,0.027-0.128,0.04-0.192,0.04C5.982,8.668,5.807,8.563,5.728,8.387"></path>`,
          name: 'statusChangeBtn',
        },
        Revision: {
          light: 'teal',
          dark: 'indigo',
          icon: `<path fill="none" d="M19.305,9.61c-0.235-0.235-0.615-0.235-0.85,0l-1.339,1.339c0.045-0.311,0.073-0.626,0.073-0.949
								c0-3.812-3.09-6.901-6.901-6.901c-2.213,0-4.177,1.045-5.44,2.664l0.897,0.719c1.053-1.356,2.693-2.232,4.543-2.232
								c3.176,0,5.751,2.574,5.751,5.751c0,0.342-0.037,0.675-0.095,1l-1.746-1.39c-0.234-0.235-0.614-0.235-0.849,0
								c-0.235,0.235-0.235,0.615,0,0.85l2.823,2.25c0.122,0.121,0.282,0.177,0.441,0.172c0.159,0.005,0.32-0.051,0.44-0.172l2.25-2.25
								C19.539,10.225,19.539,9.845,19.305,9.61z M10.288,15.752c-3.177,0-5.751-2.575-5.751-5.752c0-0.276,0.025-0.547,0.062-0.813
								l1.203,1.203c0.235,0.234,0.615,0.234,0.85,0c0.234-0.235,0.234-0.615,0-0.85l-2.25-2.25C4.281,7.169,4.121,7.114,3.961,7.118
								C3.802,7.114,3.642,7.169,3.52,7.291l-2.824,2.25c-0.234,0.235-0.234,0.615,0,0.85c0.235,0.234,0.615,0.234,0.85,0l1.957-1.559
								C3.435,9.212,3.386,9.6,3.386,10c0,3.812,3.09,6.901,6.902,6.901c2.083,0,3.946-0.927,5.212-2.387l-0.898-0.719
								C13.547,14.992,12.008,15.752,10.288,15.752z"></path>`,
          name: 'statusChangeBtn',
        },
        Send: {
          customColorCombo:
            'bg-gradient-to-r from-green-500 to-green-700 hover:bg-gradient-to-r hover:from-truegray-700 hover:via-truegray-900 hover:to-black text-truegray-50',
          icon: `<path d="M17.218,2.268L2.477,8.388C2.13,8.535,2.164,9.05,2.542,9.134L9.33,10.67l1.535,6.787c0.083,0.377,0.602,0.415,0.745,0.065l6.123-14.74C17.866,2.46,17.539,2.134,17.218,2.268 M3.92,8.641l11.772-4.89L9.535,9.909L3.92,8.641z M11.358,16.078l-1.268-5.613l6.157-6.157L11.358,16.078z"></path>`,
          name: 'statusChangeBtn',
        },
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
        <a href="/all-orders" title="All Orders">
          <button class="border-none rounded-l">
            <img
              class="h-10 w-10"
              src="/img/icons/{$appTheme}/all-orders.svg"
              alt="" />
          </button>
        </a>
        <button
          class="border-none rounded-l"
          title="Refresh"
          on:click="{() => {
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
          title="Reorder"
          on:click="{() => {
            allowDrag = !allowDrag;
          }}">
          <img
            class="h-10 w-10"
            src="/img/icons/{$appTheme}/vertical{allowDrag ? '-red' : ''}.svg"
            alt="" />
        </button>
        {#if now > 7 && now < 18}
          <button
            class="border-none rounded-l"
            title="Sync with Gmail"
            on:click="{() =>
              getData('https://test.dev/email/checkCompletedForwardDesigns')}">
            <img
              class="h-10 w-10"
              src="/img/icons/{$appTheme}/email-download.png"
              alt="" />
          </button>
        {/if}
        <button
          class="border-none rounded-l"
          title="Add new order"
          on:click="{() => handleNewOrder(SimpleOrderForm)}">
          <img class="h-10 w-10" src="/img/icons/{$appTheme}/plus.svg" alt="" />
        </button>
        <button
          class="border-none rounded-r"
          title="Add & send order"
          on:click="{() => handleNewOrder(DetailedOrderForm)}">
          <img
            class="h-10 w-10"
            src="/img/icons/{$appTheme}/attach.png"
            alt="" />
        </button>
      </div>
    </Datatable>
  </div>
  {#if showForm && isFormReady}
    <div class="form">
      <Form
        bind:orderName
        bind:suggestedPrice="{price}"
        bind:selectedCompany
        bind:selectedClient
        bind:selectedVendor
        bind:rush
        bind:superRush
        bind:isFormInvalid
        bind:selectedDate
        bind:pctAmountPaid
        bind:disableActionButton
        bind:emailBody
        bind:emailSubjectAddendum
        bind:uuid
        bind:bwdThreadId
        bind:clientName
        bind:clientEmail
        bind:emergencyMode
        bind:orderAttachmentNames="{bwdOrderAttachmentNames}"
        bind:attachedFileNames
        bind:uploadedFileNames
        bind:bwdEmailSubject
        bind:isClientDefaulter
        bind:isOrderFetchedFromServer
        bind:isPPTPrice
        bind:mildError
        bind:severeError
        bind:infoMsg
        bind:warnMsg
        bind:actionSuccess
        bind:internalSuccess
        bind:chipMessage
        isDesignFromServer="{isDesignFromServer}"
        orderStatus="{orderStatus}"
        markDesignCompleted="{markDesignCompleted}"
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
  class="text-orange-900 text-truegray-600 m-1 text-green-100 bg-teal-200 bg-teal-300 bg-rose-300 bg-darkRed-300 bg-darkOrange-300 bg-red-300 bg-orange-300 bg-yellow-300 bg-green-300 bg-blue-300 bg-indigo-300 bg-purple-300 bg-pink-300 dark:bg-indigo-700 text-gray-400 text-orange-500 text-teal-100 bg-teal-700 border-teal-700 text-rose-100 bg-rose-700 border-rose-700 text-darkRed-100 bg-darkRed-700 border-darkRed-700 text-darkOrange-100 bg-darkOrange-700 border-darkOrange-700 text-blue-100 bg-blue-700 border-blue-700 text-indigo-100 bg-indigo-700 border-indigo-700 text-pink-100 bg-pink-700 border-pink-700 dark:text-orange-300 bg-red-200 bg-red-300 bg-red-400 bg-red-500 bg-red-600 bg-red-700 bg-red-800 text-red-600 dark:text-darkOrange-300 text-teal-900 dark:text-indigo-300 dark:text-darkRed-300 dark:text-teal-300 text-amber-900 dark:text-indigo-300 dark:text-rose-300 dark:bg-darkOrange-700 dark:bg-truegray-700 dark:bg-darkRed-700 dark:bg-teal-700 dark:bg-rose-700 bg-orange-200 text-yellow-900 bg-yellow-200 text-green-900 text-red-400 bg-red-100 bg-green-100 text-green-400 text-yellow-400 bg-yellow-100 bg-green-200 bg-green-700 text-red-900 bg-red-200 bg-gray-400 bg-gray-300" />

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
