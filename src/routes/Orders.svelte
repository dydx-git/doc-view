<script>
  import Tailwindcss from "../components/Tailwindcss.svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  // import data from "../components/datatable/data/data.js";
  import Form from "../components/forms/OrderEditForm.svelte";
  import { slide } from "svelte/transition";

  const fetchOrders = (async () => {
    const response = await fetch("http://localhost/doc-api/order/read")
      .then(response => response.json())
      .then(json => json);

    return response;
  })();

  const handleKeydown = e => {
    console.log(e.key);
    if (e.keyCode === "27") {
      console.log("escape was called");
      searchInputRef.focus();
      searchInput = "";
    }
  };

  let submit = () => {
    let body = {
      name: orderName,
      price: price,
      clientid: selectedClient.value,
      vendorid: selectedVendor.value,
      rush: rush
    };

    (async () => {
      const response = await fetch("http://localhost/doc-api/order/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: JSON.stringify(body)
      });
    })();
  };

  let showEditForm = false;

  let orderName;
  let price;
  let selectedClient;
  let selectedVendor;
  let rush;

  let cancel = () => (showEditForm = false);

  const handleRowClick = e => {
    if (e.detail.target.name === "editOrderBtn") {
      orderName = e.detail.row.name;
      price = e.detail.row.price;
      selectedClient = {
        value: e.detail.row.clientid,
        label: e.detail.row.clientname
      };
      selectedVendor = {
        value: e.detail.row.vendorid,
        label: e.detail.row.vendorname
      };
      showEditForm = true;
    }
  };

  let columndata = [
    // Array of objects
    {
      label: "Serial", // Column name
      field: "serial", // Field name from row
      numeric: true, // Affects sorting
      html: false // Escapes output if false.
    },
    {
      label: "First Name", // Column name
      field: "name", // Field name from row
      numeric: false, // Affects sorting
      html: false // Escapes output if false.
    },
    {
      label: "Last Name",
      field: "price",
      numeric: false,
      html: false
    },
    {
      label: "Age",
      field: "clientname",
      numeric: true,
      html: false
    },
    {
      label: "State",
      field: "date",
      numeric: false,
      html: false
    },
    {
      label: "Status",
      field: "stat",
      numeric: false,
      html: false
    },
    {
      label: "Action",
      field: function(data) {
        return (
          '<div class="py-2">' +
          '<Button name="editOrderBtn" class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded" name="edit_button">Edit</Button>' +
          "</div>"
        );
      },
      numeric: false,
      html: true
    }
  ];
</script>

<Tailwindcss />

{#await fetchOrders}
  <h1>...waiting</h1>
{:then data}
  {#if !showEditForm}
    <div transition:slide="{{ duration: 100 }}">
      <Datatable
        rows="{data}"
        title="Orders"
        columns="{columndata}"
        process="local"
        on:row-click="{handleRowClick}"
      />
    </div>
  {:else}
    <div>
      <Form
        {cancel}
        bind:orderName
        bind:price
        bind:selectedClient
        bind:selectedVendor
        bind:rush
        {submit}
      />
    </div>
  {/if}
{:catch error}
  {console.log(error)}
{/await}

<p>{orderName}</p>
