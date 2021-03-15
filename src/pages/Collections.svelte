<script>
  import { onMount, onDestroy } from "svelte";
  import { Router, Link, Route } from "svelte-routing";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import Chip from "../components/Chip.svelte";
  import columns from "../components/datatable/column-data/invoice.js";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import { getMonthName } from "../helpers/functions";

  let isMounted;

  let chipMessage;
  let mildError,
    severeError,
    infoMsg,
    warnMsg,
    actionSuccess,
    internalSuccess = false;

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
          companyToName[company] +
          `'s Collection of ${getMonthName(
            now.getMonth() - 1
          )} ${now.getFullYear()}`;
      else if (company === "all")
        tableTitle = "Total Collection Across Companies";
      else tableTitle = "Pending Collections Across Companies";
    }
  };

  const fetchData = async () => {
    if (isMounted) {
      fetchInvoices = getData("https://test.dev/invoice/read/" + company);
      [fetchInvoices] = await Promise.all([fetchInvoices]);
      invoicesData = await fetchInvoices.json();
    }
  };

  const handleRowClick = (e) => {
    switch (e.detail.target.name) {
      case "statusChangeBtn":
        (async () => {
          const response = await submitData(
            "https://test.dev/invoice/updateStatus",
            {
              id: e.detail.row.id,
            }
          );

          if (response.ok) {
            chipMessage = "Status updated";
            actionSuccess = true;
            fetchData();
          }
        })();

        break;

      case "sendThankYouEmailBtn":
        (async () => {
          const response = await submitData(
            "https://test.dev/invoice/sendThankYouForPaymentEmail",
            {
              id: e.detail.row.id,
            }
          );

          if (response.ok) {
            const eventBtn = e.detail.target.closest("button");
            if (eventBtn.classList.contains("slide-in")) {
              eventBtn.classList.remove("slide-in");
              eventBtn.classList.add("slide-out");
            }
            chipMessage = "Thank you email sent!";
            actionSuccess = true;
            fetchData();
          }
        })();

        break;

      case "sendInvoiceReminderEmailBtn":
        (async () => {
          const response = await submitData(
            "https://test.dev/invoice/sendPaymentReminder",
            {
              id: e.detail.row.clientid,
              date: e.detail.row.date,
            }
          );

          if (response.ok) {
            const eventBtn = e.detail.target.closest("button");
            if (eventBtn.classList.contains("slide-in")) {
              eventBtn.classList.remove("slide-in");
              eventBtn.classList.add("slide-out");
            }
            chipMessage = "Reminder email sent!";
            actionSuccess = true;
            fetchData();
          }
        })();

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

  <Chip
    bind:mildError
    bind:severeError
    bind:internalSuccess
    bind:actionSuccess
    bind:warnMsg
    bind:infoMsg>{chipMessage}</Chip>

  <div>
    <Datatable
      sortable="{sortable}"
      title="{tableTitle}"
      rows="{invoicesData}"
      columns="{columns}"
      process="local"
      on:row-click="{handleRowClick}"
      columnToCustomize="statusInfo"
      customizedTargetColor="{{
        Late: { light: 'yellow', dark: 'darkOrange' },
        Due: { light: 'red', dark: 'rose' },
        Paid: { light: 'green', dark: 'teal' },
      }}" />
  </div>
</div>
