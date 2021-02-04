<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Switch from "../components/Switch.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Form from "../components/forms/ClientForm.svelte";
  import Chip from "../components/Chip.svelte";
  import { downloadPDF } from "../helpers/functions.js";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/clients.js";

  let printable = false;
  let exportable = false;

  let showForm = false;

  let invoiceMode = false;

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
      fetchClients = getData("https://doc-api.test/client/read");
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

  const handleRowClick = (e) => {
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
        postURL = "https://doc-api.test/client/update";
        break;

      case "deleteClientBtn":
        postURL = "https://doc-api.test/client/delete";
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
        downloadPDF("https://doc-api.test/invoice/sendInvoicePDF", {
          id: e.detail.row.clientid,
          mode: invoiceMode ? "S" : "D",
        });
        break;

      default:
        break;
    }
  };

  const handleNewClient = () => {
    postURL = "https://doc-api.test/client/create";
    showForm = true;
  };

  const generateRevenue = async () => {
    const response = await getData("https://doc-api.test/revenue/write");
    if (response.ok) {
      chipMessage = "Revenue succesfully generated";
      internalSuccess = true;
    }
  };

  const emailAllInvoices = async () => {
    const response = await submitData(
      "https://doc-api.test/invoice/sendAllInvoicesPDF"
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
      on:row-click="{handleRowClick}">
      <div slot="info">
        <Switch
          bind:checked="{invoiceMode}"
          id="emailInvoiceSwitch"
          text="Email Invoices?" />
      </div>
      <div slot="action-button">
        <button class="border-none rounded-l" on:click="{generateRevenue}">
          <img
            class="h-10 w-10"
            src="/img/icons/{localStorage.theme}/statistics.svg"
            alt="" />
        </button>
        <button
          class="border-none px-1 rounded-l"
          on:click="{emailAllInvoices}">
          <img
            class="h-10 w-10"
            src="/img/icons/{localStorage.theme}/invoice-send.svg"
            alt="" />
        </button>
        <button class="border-none rounded-r" on:click="{handleNewClient}">
          <img
            class="h-10 w-10"
            src="/img/icons/{localStorage.theme}/plus.svg"
            alt="" />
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
