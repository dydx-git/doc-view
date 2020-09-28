<script>
  import { onMount, onDestroy } from "svelte";
  import { Router, Link, Route } from "svelte-routing";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/invoice.js";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";

  let isMounted;
  let invoicesData;
  let fetchInvoices;
  let company;
  let tableTitle;

  let companyToName = {
    bww: "Buffalo",
    itec: "iTec",
    thread: "Thread",
  };

  const setcompany = () => {
    const lastMonth = Date();
    console.log(lastMonth);
    if (typeof window !== "undefined") {
      let url = window.location.href.toString();
      company = url.substring(url.lastIndexOf("/") + 1);
      if (company in companyToName)
        tableTitle =
          companyToName[company] + `'s Collection of ${lastMonth.getMonth()}`;
      else tableTitle = "Pending Collections Across Companies";
    }
  };

  const fetchData = () => {
    if (isMounted) {
      fetchInvoices = getData(
        "http://localhost/doc-api/invoice/read/" + company
      );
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
    setcompany();
    fetchData();
  });

  onDestroy(() => {
    isMounted = false;
  });
</script>

<Router>
  <Link to="bww" />
  <Link to="itec" />
  <Link to="thread" />
  <Link to="pending" />

  <Route path="bww">
    <p class="hidden">{setcompany()} {fetchData()}</p>
  </Route>
  <Route path="itec">
    <p class="hidden">{setcompany()} {fetchData()}</p>
  </Route>
  <Route path="thread">
    <p class="hidden">{setcompany()} {fetchData()}</p>
  </Route>
  <Route path="pending">
    <p class="hidden">{setcompany()} {fetchData()}</p>
  </Route>
</Router>

<div>
  {#await fetchInvoices}
    <Spinner />
  {/await}
  <div>
    <Datatable
      title="{tableTitle}"
      rows="{invoicesData}"
      columns="{columns}"
      process="local"
      on:row-click="{handleRowClick}"
      columnToCustomize="statusInfo"
      customizedTargetColor="{{ Late: 'yellow', Due: 'red', Paid: 'green' }}" />
  </div>
</div>
