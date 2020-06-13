<script>
  import { onMount, onDestroy } from "svelte";
  import Tailwindcss from "../components/Tailwindcss.svelte";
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
      name: clientName,
      email: email,
      phone: phone,
      address: address,
      paym: selectedPaymentMethod
        ? selectedPaymentMethod.value
        : selectedPaymentMethod,
      companyid: selectedCompany ? selectedCompany.value : selectedCompany,
      employeeid: selectedEmployee ? selectedEmployee.value : selectedEmployee
    };
  };

  const fetchData = () => {
    if (isMounted) {
      fetchClients = getData("http://localhost/doc-api/client/read");
      (async function() {
        clientsData = await fetchClients;
      })();
    }
  };

  const handleKeydown = e => {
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
    }
  };

  const handleRowClick = e => {
    if (e.detail.target.name === "editClientBtn") {
      clientName = e.detail.row.name;
      email = e.detail.row.email;
      phone = e.detail.row.phone;
      address = e.detail.row.address;
      selectedPaymentMethod = {
        value: e.detail.row.paymid, // this does not exist
        label: e.detail.row.paym
      };
      selectedCompany = {
        value: e.detail.row.companyid,
        label: e.detail.row.companyname
      };
      selectedEmployee = {
        value: e.detail.row.employeeid,
        label: e.detail.row.employeename
      };

      formTitle = "Edit Client";
      showForm = true;
      postURL = "http://localhost/doc-api/client/update";
    }
    if (e.detail.target.name === "statusChangeBtn") fetchData();
  };

  const handleNewClient = () => {
    postURL = "http://localhost/doc-api/client/create";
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

<Tailwindcss />

<div>
  {#await fetchClients}
    <Spinner />
  {:then}

  {/await}

  {#if !showForm}
    <div transition:slide="{{ duration: 100 }}">
      <Datatable
        rows="{clientsData}"
        title="Clients"
        {columns}
        process="local"
        {printable}
        {exportable}
        on:row-click="{handleRowClick}">
        <button
          class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800
          font-semibold shadow py-2 px-4 rounded"
          on:click="{handleNewClient}">
          Add new client
        </button>
      </Datatable>
    </div>
  {:else}
    <div>
      <Form
        bind:clientName
        bind:email
        bind:phone
        bind:address
        bind:selectedPaymentMethod
        bind:selectedCompany
        bind:selectedEmployee
        bind:isFormInvalid
        {submit}
        bind:showForm
        title="{formTitle}" />
    </div>
  {/if}
</div>

<svelte:window on:keydown="{handleKeydown}" />
