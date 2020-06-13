<script>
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
