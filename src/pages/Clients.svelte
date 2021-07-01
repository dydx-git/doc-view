<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Select from "../components/select/Select.svelte";
  import Switch from "../components/Switch.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Form from "../components/forms/ClientForm.svelte";
  import Chip from "../components/Chip.svelte";
  import { appTheme } from "../stores/index";
  import { downloadPDF } from "../helpers/functions.js";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/clients.js";

  let printable = false;
  let exportable = false;

  let showForm = false;

  let invoiceMode = false;

  let clientDt = { time: null, name: null };

  let monthAgoForInvoice = 2;

  const monthsData = [
    { value: 1, label: "This Month" },
    { value: 2, label: "Last Month" },
    { value: 3, label: "2 months ago" },
    { value: 4, label: "3 months ago" },
    { value: 5, label: "4 months ago" },
    { value: 6, label: "5 months ago" },
  ];

  let clientId;
  let clientName;
  let email;
  let phone;
  let address;
  let selectedPaymentMethod;
  let selectedCompany;
  let selectedEmployee;

  let fetchClients;
  let clientsData;
  let isMounted;

  let formTitle = "Add Client";
  let postURL;
  let isFormInvalid;

  let body;

  let chipMessage;
  let mildError,
    severeError,
    infoMsg,
    warnMsg,
    actionSuccess,
    internalSuccess = false;

  const clearFormInputs = () => {
    clientName = "";
    email = "";
    phone = "";
    address = "";
    selectedPaymentMethod = null;
    selectedCompany = null;
    selectedEmployee = null;
  };

  const prepareBody = () => {
    body = {
      id: clientId,
      name: clientName,
      email: email,
      phone: phone,
      address: address,
      paym: selectedPaymentMethod,
      companyid: selectedCompany,
      employeeid: selectedEmployee,
    };
  };

  const fetchData = async () => {
    if (isMounted) {
      fetchClients = getData("https://test.dev/client/read");
      [fetchClients] = await Promise.all([fetchClients]);
      clientsData = await fetchClients.json();
    }
  };

  const handleKeydown = (e) => {
    if (e.key === "a" && e.altKey) {
      handleNewClient();
    }
  };

  let submit = async () => {
    if (isFormInvalid) return;
    prepareBody();
    if (isMounted) {
      const response = await submitData(postURL, body);

      if (response.ok) {
        chipMessage = "Successfully added/edited";
        actionSuccess = true;
        fetchData();
        showForm = false;
        clearFormInputs();
      }
    }
  };

  const getClientCurrentTime = async (address) => {
    const timeZoneKey =
      "AtjOUCMZmj3S0tmmRlCpbbKc5EVbPcJ4Uy1ETO_ILJZeWmH47RuzXjsmVQ4puzK2";
    const response = await getData(
      "https://dev.virtualearth.net/REST/v1/TimeZone/?query=" +
        address +
        "&key=" +
        timeZoneKey,
      false
    );
    const result = await response.json();
    const clientLocationTime =
      result.resourceSets[0].resources[0].timeZoneAtLocation[0].timeZone[0]
        .convertedTime.localTime;
    const dateTime = new Date(clientLocationTime);
    return dateTime;
  };

  const handleRowClick = async (e) => {
    const selectedText = window.getSelection().toString().trim();
    if (
      selectedText.length > 5 &&
      !e.detail.target.name &&
      !/[a-zA-Z]/g.test(selectedText) &&
      e.detail.row.address.length > 20
    ) {
      clientDt.time = await getClientCurrentTime(e.detail.row.address);
      clientDt.name = e.detail.row.clientname.split(" ").shift();
      setTimeout(() => (clientDt = { time: null, name: null }), 5000);
    }
    switch (e.detail.target.name) {
      case "editClientBtn":
        clientId = e.detail.row.clientid;
        clientName = e.detail.row.clientname;
        email = e.detail.row.email;
        phone = e.detail.row.phone;
        address = e.detail.row.address;
        selectedPaymentMethod = e.detail.row.paym;
        selectedCompany = e.detail.row.companyid;
        selectedEmployee = e.detail.row.employeeid;

        formTitle = "Edit Client";
        showForm = true;
        postURL = "https://test.dev/client/update";
        break;

      case "deleteClientBtn":
        postURL = "https://test.dev/client/delete";
        (async () => {
          const response = await submitData(postURL, {
            id: e.detail.row.clientid,
          });
          if (response.ok) {
            chipMessage = "Successfully deleted";
            warnMsg = true;
            fetchData();
          }
        })();
        break;

      case "invoiceClientBtn":
        chipMessage = "The invoice should download momentarily";
        actionSuccess = true;
        downloadPDF(
          `https://test.dev/invoice/sendInvoicePDF/${monthAgoForInvoice}`,
          {
            id: e.detail.row.clientid,
            mode: invoiceMode ? "S" : "D",
          }
        );
        break;

      default:
        break;
    }
  };

  const handleNewClient = () => {
    postURL = "https://test.dev/client/create";
    showForm = true;
  };

  const generateRevenue = async () => {
    const response = await getData("https://test.dev/revenue/write");
    if (response.ok) {
      chipMessage = "Revenue succesfully generated";
      internalSuccess = true;
    }
  };

  const emailAllInvoices = async () => {
    const response = await submitData(
      "https://test.dev/invoice/sendAllInvoicesPDF"
    );
    if (response.ok) {
      chipMessage = "Emails should now be sent to all clients";
      internalSuccess = true;
    }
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
  {#await fetchClients}
    <Spinner />
  {/await}

  <Chip
    bind:mildError
    bind:severeError
    bind:internalSuccess
    bind:actionSuccess
    bind:warnMsg
    bind:infoMsg>{chipMessage}</Chip>

  <div class:show="{!showForm}" class:hide="{showForm}">
    <Datatable
      rows="{clientsData}"
      title="Clients"
      columns="{columns}"
      process="local"
      printable="{printable}"
      exportable="{exportable}"
      hidden="{showForm}"
      on:row-click="{handleRowClick}">
      <div slot="info">
        {#if clientDt.time}
          <p class="dark:text-truegray-50 mt-7 absolute">
            {clientDt.name}'s current time is
            <span class="text-green-500">
              {clientDt.time.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}</span>
          </p>
        {/if}
        <!-- <Switch
          bind:checked="{invoiceMode}"
          id="emailInvoiceSwitch"
          text="Email Invoices?" /> -->
        <!-- <Select
          items="{monthsData}"
          bind:selectedItemId="{monthAgoForInvoice}"
          placeholder="Select month(s) ago" /> -->
      </div>
      <div slot="action-button">
        <!-- <button class="border-none rounded-l" on:click="{generateRevenue}">
          <img
            class="h-10 w-10"
            src="/img/icons/{$appTheme}/statistics.svg"
            alt="" />
        </button>
        <button
          class="border-none px-1 rounded-l"
          on:click="{emailAllInvoices}">
          <img
            class="h-10 w-10"
            src="/img/icons/{$appTheme}/invoice-send.svg"
            alt="" />
        </button> -->
        <button class="border-none rounded-r" on:click="{handleNewClient}">
          <img class="h-10 w-10" src="/img/icons/{$appTheme}/plus.svg" alt="" />
        </button>
      </div>
    </Datatable>
  </div>

  {#if showForm}
    <div class="form">
      <Form
        bind:clientName
        bind:email
        bind:phone
        bind:address
        bind:selectedPaymentMethod
        bind:selectedCompany
        bind:selectedEmployee
        bind:isFormInvalid
        submit="{submit}"
        bind:showForm
        title="{formTitle}" />
    </div>
  {/if}
</div>

<svelte:window on:keydown="{handleKeydown}" />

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
