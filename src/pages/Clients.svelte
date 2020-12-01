<script>
  import { onMount, onDestroy } from "svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import Form from "../components/forms/ClientForm.svelte";
  import Checkbox from "svelte-checkbox";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/clients.js";

  let printable = false;
  let exportable = false;

  let showForm = false;

  let invoiceMode;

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

  const fnGetFileNameFromContentDispostionHeader = function (header) {
    const contentDisposition = header.split(';')[1];
    
    const result = contentDisposition.split('"')[1];

    return result;
};

  const downloadPDF = async(postURL, body) => {
    if (typeof postURL === 'undefined') {
      console.log('no postURL given');
      return;
    }
    let headers = new Headers();
    headers.append('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');

    fetch(postURL, {
        method: 'POST',
        credentials: "include",
        headers: headers,
        body: JSON.stringify(body)
    })
    .then(async res => ({
        filename: fnGetFileNameFromContentDispostionHeader(res.headers.get('Content-Disposition')),
        blob: await res.arrayBuffer()
    }))
    .then(resObj => {
        // It is necessary to create a new blob object with mime-type explicitly set for all browsers except Chrome, but it works for Chrome too.
        const newBlob = new Blob([resObj.blob], { type: 'application/pdf' });

        // MS Edge and IE don't allow using a blob object directly as link href, instead it is necessary to use msSaveOrOpenBlob
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
            window.navigator.msSaveOrOpenBlob(newBlob);
        } else {
            // For other browsers: create a link pointing to the ObjectURL containing the blob.
            const objUrl = window.URL.createObjectURL(newBlob);

            let link = document.createElement('a');
            link.href = objUrl;
            link.download = resObj.filename;
            link.click();

            // For Firefox it is necessary to delay revoking the ObjectURL.
            setTimeout(() => { window.URL.revokeObjectURL(objUrl); }, 250);
        }
    })
    .catch((error) => {
        console.log('DOWNLOAD ERROR', error);
    });
  }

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
        submitData(postURL, { id: e.detail.row.clientid });
        console.log("clicked del button");
        fetchData();
        break;

      case "invoiceClientBtn":
        (async () => {
          const content = await downloadPDF(
            "https://doc-api.test/invoice/sendInvoicePDF",
            {
              id: e.detail.row.clientid,
              mode: invoiceMode ? "S" : "D",
            }
          );
          // if (Boolean(content)) {
          //   window.location = content;
          // }
        })();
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
    const isSuccessful = await getData("https://doc-api.test/revenue/write");
    console.log(isSuccessful);
  };

  const emailAllInvoices = async () => {
    const isSuccessful = await submitData(
      "https://doc-api.test/invoice/sendAllInvoicesPDF"
    );
    console.log(isSuccessful);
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
      <div slot="info">
        <div class="flex">
          <Checkbox size="1.5rem" bind:checked="{invoiceMode}" />
          <div class="mx-2 text-l">Email Invoices?</div>
        </div>
      </div>
      <div slot="action-button">
        <button class="border-none rounded-l" on:click="{generateRevenue}">
          <img class="h-10 w-10" src="/img/icons/statistics.svg" alt="" />
        </button>
        <button
          class="border-none px-1 rounded-l"
          on:click="{emailAllInvoices}">
          <img
            class="h-10 w-10"
            src="/img/icons/invoice-{invoiceMode ? 'send' : 'download'}.svg"
            alt="" />
        </button>
        <button class="border-none rounded-r" on:click="{handleNewClient}">
          <img class="h-10 w-10" src="/img/icons/plus.svg" alt="" />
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
