<script>
  import Tailwindcss from "../components/Tailwindcss.svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import { Circle2 } from "svelte-loading-spinners";
  import Form from "../components/forms/OrderEditForm.svelte";
  import { slide } from "svelte/transition";

  let ordersData;

  const getData = () => {
    return (async () => {
      const response = await fetch("http://localhost/doc-api/order/read")
        .then(response => response.json())
        .then(json => json)
        .catch(error => {
          return error;
        });
      ordersData = response;
      return ordersData;
    })();
  };

  let fetchOrders = getData();

  let sortable = true;

  const handleKeydown = e => {
    if (e.key === "Escape") {
      cancel();
    }
    if (e.key === "a" && e.altKey) {
      showEditForm = true;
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
    if (e.detail.target.name === "statusChangeBtn") fetchOrders = getData();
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
      numeric: false,
      html: false
    },
    {
      label: "Age",
      field: "vendorname",
      numeric: false,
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
      field: function(data) {
        return (
          '<button name="statusChangeBtn" class="outline-none">' +
          data.stat +
          "</button>"
        );
      },
      numeric: false,
      html: true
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

<div>
  {#await fetchOrders}
    <div class="flex flex-wrap absolute top-2 right-0">
      <div class="px-4 py-10 m-2">
        <Circle2 />
      </div>
    </div>
  {:then data}

  {:catch error}
    <p>An error occurred!</p>
  {/await}

  {#if !showEditForm}
    <div transition:slide="{{ duration: 100 }}">
      <Datatable
        rows="{ordersData}"
        title="Orders"
        columns="{columndata}"
        process="local"
        {sortable}
        on:row-click="{handleRowClick}"
        columnToCustomize="stat"
        customizedTargetColor="{{ Pending: 'orange', Done: 'green', Overdue: 'red' }}"
      />
    </div>
  {:else}
    <div transition:slide="{{ duration: 100 }}">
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
</div>
<svelte:window on:keydown="{handleKeydown}" />
