<script>
  import { Router, Link, Route } from "svelte-routing";
  import { onMount, onDestroy } from "svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import columns from "../components/datatable/column-data/invoice.js";
  import Tailwindcss from "../components/Tailwindcss.svelte";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";

  let title;

  let isMounted;
  let fetchURL;
  let invoicesData;
  let fetchInvoices;

  $: console.log(fetchURL);

  $: fetchData = () => {
    if (isMounted) {
      fetchInvoices = getData(fetchURL);
      (async function() {
        invoicesData = await fetchInvoices;
      })();
      console.log("fun ran");
    }
  };

  onMount(() => {
    isMounted = true;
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

  <Route path="bww">
    <p class="hidden">
      {(fetchURL = 'http://localhost/doc-api/invoice/read')}
      {(title = "Buffalo's Collection of May 2020")}
    </p>
  </Route>
  <Route path="itec">
    <p class="hidden">
      {(fetchURL = 'http://localhost/doc-api/invoice/read/itec')}
      {(title = "iTec's Collection of May 2020")}
    </p>
  </Route>
  <Route path="thread">
    <p class="hidden">
      {(fetchURL = 'http://localhost/doc-api/invoice/read/thread')}
      {(title = "Thread's Collection of May 2020")}
    </p>
  </Route>

  <Datatable
    {title}
    row="{invoicesData}"
    {columns}
    process="local"
    columnToCustomize="status"
    customizedTargetColor="{{ Late: 'yellow', Due: 'red', Paid: 'green' }}" />
</Router>
