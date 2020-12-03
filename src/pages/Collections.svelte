<script>
  import { onMount, onDestroy } from "svelte";
  import { Router, Link, Route } from "svelte-routing";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import { toast } from '@zerodevx/svelte-toast';
  import columns from "../components/datatable/column-data/invoice.js";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import { getMonthName } from "../helpers/functions";

  let isMounted;
  let invoicesData;
  let fetchInvoices;
  let company;
  let tableTitle;
  let sortable = false;

  let companyToName = {
    bww: "Buffalo",
    itec: "iTec",
    thread: "Thread",
  };

  const setcompany = () => {
    if (typeof window !== "undefined") {
      let url = window.location.href.toString();
      company = url.substring(url.lastIndexOf("/") + 1);
      const now = new Date();
      if (company in companyToName)
        tableTitle =
          companyToName[company] + `'s Collection of ${getMonthName(now.getMonth()-1)} 2020`;
      else if (company === 'all') tableTitle = "Total Collection Across Companies";
      else tableTitle = "Pending Collections Across Companies";
    }
  };

  const pushSuccessNotification = (text) => {
    toast.push(text, {
      theme: {
        '--toastBackground': '#48BB78',
        '--toastColor': '#ffffff',
      }
    });
  };

  const fetchData = () => {
    if (isMounted) {
      fetchInvoices = getData("https://doc-api.test/invoice/read/" + company);
      (async function () {
        invoicesData = await fetchInvoices;
      })();
    }
  };

  const handleRowClick = async (e) => {
    switch (e.detail.target.name) {
      case "statusChangeBtn":
        const postURL = "https://doc-api.test/invoice/updateStatus";
        const isDataSubmitted = await submitData(postURL, {
          id: e.detail.row.id,
        });

        if (isDataSubmitted) {
          pushSuccessNotification('Status updated');
          fetchData();
        }

        break;
    }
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
  <Link to="all" />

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
  <Route path="all">
    <p class="hidden">{setcompany()} {fetchData()}</p>
  </Route>
</Router>

<div>
  {#await fetchInvoices}
    <Spinner />
  {/await}
  <div>
    <Datatable
      sortable="{sortable}"
      title="{tableTitle}"
      rows="{invoicesData}"
      columns="{columns}"
      process="local"
      on:row-click="{handleRowClick}"
      columnToCustomize="statusInfo"
      customizedTargetColor="{{ Late: 'yellow', Due: 'red', Paid: 'green' }}" />
  </div>
</div>
