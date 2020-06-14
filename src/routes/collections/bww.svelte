<script>
  import { onMount, onDestroy } from "svelte";
  import { getData } from "../../services/fetchData.js";
  import { submitData } from "../../services/postData.js";
  import columns from "../../components/datatable/column-data/invoice.js";
  import Tailwindcss from "../../components/Tailwindcss.svelte";
  import Datatable from "../../components/datatable/DataTable.svelte";
  import Spinner from "../../components/Spinner.svelte";

  let isMounted;
  let invoicesData;
  let fetchInvoices;

  const fetchData = () => {
    if (isMounted) {
      fetchInvoices = getData("http://localhost/doc-api/invoice/read/bww");
      (async function () {
        invoicesData = await fetchInvoices;
      })();
    }
  };

  const handleRowClick = (e) => {
    if (e.detail.target.name === "editOrderBtn") {
      orderName = e.detail.row.name;
      price = e.detail.row.price;
      selectedClient = {
        value: e.detail.row.clientid,
        label: e.detail.row.clientname,
      };
      selectedVendor = {
        value: e.detail.row.vendorid,
        label: e.detail.row.vendorname,
      };
      rush = e.detail.row.status == "Rush" ? true : false;
      formTitle = "Edit Order";
      showForm = true;
      postURL = "http://localhost/doc-api/order/update";
    }
    if (e.detail.target.name === "statusChangeBtn") fetchData();
  };

  onMount(() => {
    isMounted = true;
    fetchData();
  });

  onDestroy(() => {
    isMounted = false;
  });
</script>

<div>
  {#await fetchInvoices}
    <Spinner />
  {/await}
  <div>
    <Datatable
      title="Buffalo's Collection of May 2020"
      rows="{invoicesData}"
      {columns}
      process="local"
      on:row-click="{handleRowClick}"
      columnToCustomize="statusInfo"
      customizedTargetColor="{{ Late: 'yellow', Due: 'red', Paid: 'green' }}" />
  </div>
</div>
