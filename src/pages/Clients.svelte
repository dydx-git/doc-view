<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Form from "../components/forms/ClientForm.svelte";
  import { slide } from "svelte/transition";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/clients.js";

  let printable = false;
  let exportable = false;

  let showForm = false;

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

  const fetchData = () => {
    if (isMounted) {
      fetchClients = getData("https://doc-api.test/client/read");
      (async function () {
        clientsData = await fetchClients;
      })();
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
      const isDataSubmitted = await submitData(postURL, body);

      if (isDataSubmitted) {
        showForm = false;
        clearFormInputs();
        fetchClients();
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

      case "statusChangeBtn":
        postURL = "https://doc-api.test/order/toggleStatus";
        submitData(postURL, { id: e.detail.row.designid });
        fetchData();
        break;

      case "deleteClientBtn":
        postURL = "https://doc-api.test/order/delete";
        submitData(postURL, { id: e.detail.row.designid });
        console.log("clicked del button");
        fetchData();
        break;

      default:
        break;
    }
  };

  const handleNewClient = () => {
    postURL = "https://doc-api.test/client/create";
    clearFormInputs();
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
  {#await fetchClients}
    <Spinner />
  {/await}

  <div class:show="{!showForm}" class:hide="{showForm}">
    <Datatable
      rows="{clientsData}"
      title="Clients"
      columns="{columns}"
      process="local"
      printable="{printable}"
      exportable="{exportable}"
      on:row-click="{handleRowClick}">
      <button
        class="border-none rounded-r"
        on:click="{handleNewClient}"
        slot="action-button">
        <img class="h-10 w-10" src="/img/icons/plus.svg" alt="" />
      </button>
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
