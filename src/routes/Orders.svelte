<script>
  import { onMount } from "svelte";
  import Tailwindcss from "../components/Tailwindcss.svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import { Circle2 } from "svelte-loading-spinners";
  import Form from "../components/forms/OrderEditForm.svelte";
  import { slide } from "svelte/transition";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";

  let showEditForm = false;

  let orderName;
  let price;
  let selectedClient = { value: "", label: "" };
  let selectedVendor = { value: "", label: "" };
  let rush;
  let fetchOrders;

  let ordersData;
  let sortable = true;

  let body = {
    name: orderName,
    price: price,
    clientid: selectedClient.value,
    vendorid: selectedClient.value,
    rush: rush
  };

  const fetchData = () => {
    fetchOrders = getData("http://localhost/doc-api/order/read");
    (async function() {
      ordersData = await fetchOrders;
    })();
  };

  onMount(() => {
    fetchData();
  });

  const handleKeydown = e => {
    if (e.key === "a" && e.altKey) {
      showEditForm = true;
    }
  };

  let submit = () => {
    submitData("http://localhost/doc-api/order/read", body);
    showEditForm = false;
  };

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
    if (e.detail.target.name === "statusChangeBtn") fetchData();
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
          data.status +
          "</button>"
        );
      },
      numeric: false,
      html: true
    },
    {
      label: "Status",
      field: "status",
      numeric: true,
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
        columnToCustomize="status"
        customizedTargetColor="{{ Pending: 'yellow', Rush: 'orange', Completed: 'green', Overdue: 'red' }}"
        ,
      />
    </div>
  {:else}
    <div transition:slide="{{ duration: 100 }}">
      <Form
        bind:orderName
        bind:price
        bind:selectedClient
        bind:selectedVendor
        bind:rush
        {submit}
        bind:showForm="{showEditForm}"
        title="Edit Order"
      />
    </div>
  {/if}
</div>
<svelte:window on:keydown="{handleKeydown}" />
