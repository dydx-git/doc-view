<script>
  import { onMount, onDestroy } from "svelte";
  import { Router, Link, Route } from "svelte-routing";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import Chip from "../components/Chip.svelte";
  import columns from "../components/datatable/column-data/invoice.js";
  import Datatable from "../components/datatable/DataTable.svelte";
  import Spinner from "../components/Spinner.svelte";
  import { appTheme } from "../stores/index";
  import { linear } from "svelte/easing";
  import { fly, fade } from "svelte/transition";
  import Select from "../components/select/Select.svelte";
  import Switch from "../components/Switch.svelte";
  import { downloadPDF, getMonthName } from "../helpers/functions";

  let isMounted;

  let invoiceMode = false;
  let invoiceMnemonic = {};
  (invoiceMnemonic[false] = "D"), (invoiceMnemonic[true] = "S");
  let invoiceToAll = false;
  $: sendInvoiceToAll = invoiceMnemonic[invoiceMode] === "S" && invoiceToAll;
  $: invoiceModeSwitchText =
    invoiceMnemonic[invoiceMode] === "S" ? "Email Invoice" : "Download Invoice";
  $: invoiceToAllSwitchText = sendInvoiceToAll
    ? "Email invoices to everyone"
    : "Email Invoice to: ";

  const now = new Date();

  let selectedMonth = now.getMonth();
  let selectedYear = now.getFullYear();
  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];
  const thisYear = new Date().getUTCFullYear();
  const yearsArray = Array(thisYear - (thisYear - 3))
    .fill("")
    .map((v, idx) => thisYear - idx)
    .sort();
  const years = [];
  yearsArray.forEach((year) => {
    years.push({ label: String(year), value: year });
  });

  $: showGenRevenueBtn =
    (now.getDate() <= 5 || now.getDate() > 25) &&
    selectedClient == null &&
    invoiceMnemonic[invoiceMode] != "S";
  $: selectedMonth = selectedMonth == 0 ? 12 : selectedMonth;

  let selectedClient;
  let clientsData;
  let fetchClients;
  let isClientSelectDirty = false;

  $: isClientEmpty = selectedClient == null ? true : false;
  $: selectedClientName =
    selectedClient == null
      ? "a specific client"
      : clientsData.filter((item) => item.value == selectedClient)[0]["label"];

  let chipMessage;
  let mildError,
    severeError,
    infoMsg,
    warnMsg,
    actionSuccess,
    internalSuccess = false;

  let title = "Generate Invoice";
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

  const fetchInvoicesData = async () => {
    if (isMounted) {
      fetchInvoices = getData("https://test.dev/invoice/read/" + company);
      [fetchInvoices] = await Promise.all([fetchInvoices]);
      invoicesData = await fetchInvoices.json();
    }
  };
  const fetchClientsData = async () => {
    if (isMounted) {
      fetchClients = getData("https://test.dev/entity/read/client");
      [fetchClients] = await Promise.all([fetchClients]);
      clientsData = await fetchClients.json();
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
            fetchInvoicesData();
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
            fetchInvoicesData();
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
            fetchInvoicesData();
          }
        })();

        break;
    }
  };

  $: showInvoiceControls = company == "gen" ? true : false;

  const clearFields = () => {
    selectedClient = null;
    selectedMonth = now.getMonth();
    selectedYear = now.getFullYear();
    invoiceMode = false;
    invoiceToAll = false;
  };

  const submitInvoiceRequest = async () => {
    const now = new Date();
    const monthYear = `${selectedYear}-${selectedMonth}-02 ${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
    let response;

    if (invoiceToAll) {
      response = await submitData(
        "https://test.dev/invoice/sendAllInvoicesPDF"
      );
      if (response.ok) {
        chipMessage = "Invoices are now being sent to clients";
        actionSuccess = true;
      } else {
        chipMessage = "Something went wrong";
        severeError = true;
      }
    } else {
      downloadPDF("https://test.dev/invoice/sendInvoicePDF", {
        client: selectedClient,
        date: monthYear,
        mode: invoiceMnemonic[invoiceMode],
      });
      chipMessage = "The Invoice PDF should download momentarily";
      actionSuccess = true;
    }
  };

  const generateRevenue = async () => {
    const response = await getData("https://test.dev/revenue/write");
    if (response.ok) {
      chipMessage = "Revenue succesfully generated";
      internalSuccess = true;
    }
  };

  onMount(() => {
    isMounted = true;
    setcompany();
    if (company !== "gen") {
      fetchInvoicesData();
    } else {
      fetchClientsData();
    }
  });

  onDestroy(() => {
    isMounted = false;
  });
</script>

<Router>
  <Link to="gen" />
  <Link to="bww" />
  <Link to="itec" />
  <Link to="thread" />
  <Link to="pending" />
  <Link to="all" />

  <Route path="gen">
    <p class="hidden">{setcompany()}</p>
  </Route>
  <Route path="bww">
    <p class="hidden">{setcompany()} {fetchInvoicesData()}</p>
  </Route>
  <Route path="itec">
    <p class="hidden">{setcompany()} {fetchInvoicesData()}</p>
  </Route>
  <Route path="thread">
    <p class="hidden">{setcompany()} {fetchInvoicesData()}</p>
  </Route>
  <Route path="pending">
    <p class="hidden">{setcompany()} {fetchInvoicesData()}</p>
  </Route>
  <Route path="all">
    <p class="hidden">{setcompany()} {fetchInvoicesData()}</p>
  </Route>
</Router>

{#if !showInvoiceControls}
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
        columnToCustomize="Status"
        customizedTargetColor="{{
          Late: { light: 'yellow', dark: 'darkOrange' },
          Due: { light: 'red', dark: 'rose' },
          Paid: { light: 'green', dark: 'teal' },
        }}" />
    </div>
  </div>
{:else}
  <div class="container mx-auto px-4 sm:px-8 py-8 w-1/2">
    <div>
      <h2 class="text-2xl dark:text-white font-semibold leading-tight my-2">
        {title}
        {#if showGenRevenueBtn}
          or
          <button
            class="text-xl bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 ml-2 rounded-l shadow dark:shadow-blue"
            on:click="{generateRevenue}"
            type="button">
            Generate Revenue
          </button>
        {/if}
      </h2>
    </div>
    <div class="flex flex-wrap mb-6">
      <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
        <div class="my-1 mb-2">
          <Switch
            id="invoiceModeSwitch"
            text="{invoiceModeSwitchText}"
            bind:checked="{invoiceMode}" />
        </div>
      </div>
      {#if invoiceMnemonic[invoiceMode] === "S"}
        <div
          class="w-full md:w-1/2 px-3 mb-6 md:mb-0"
          in:fly="{{ x: -300, easing: linear, duration: 50 }}"
          out:fly="{{ x: -300, duration: 50 }}">
          <div class="my-1 mb-2">
            <Switch
              id="invoiceAllSwitch"
              text="{invoiceToAllSwitchText}"
              offText="{`${invoiceToAllSwitchText} ${selectedClientName}`}"
              bind:checked="{invoiceToAll}" />
          </div>
        </div>
      {/if}
    </div>
    {#if !sendInvoiceToAll}
      <div
        in:fade="{{ y: -300, easing: linear, duration: 100 }}"
        out:fade="{{ y: -300, duration: 100 }}">
        <div class="flex flex-wrap mb-6">
          <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            <Select
              items="{clientsData}"
              discouragedItemHint="Deprec"
              bind:selectedItemId="{selectedClient}"
              on:focus="{() => (isClientSelectDirty = true)}"
              placeholder="Select Client" />
            {#if isClientSelectDirty && isClientEmpty}
              <p class="text-red-500 text-xs italic">
                Please fill out this field.
              </p>
            {/if}
          </div>
        </div>
        <div class="flex flex-wrap mb-6">
          <div class="w-full md:w-1/3 px-3 mb-6 md:mb-0">
            <Select
              placeholder="Select Month"
              bind:selectedItemId="{selectedMonth}"
              items="{months}" />
          </div>
          <div class="w-full md:w-2/3 mb-6 md:mb-0">
            <Select
              placeholder="Year"
              width="23%"
              bind:selectedItemId="{selectedYear}"
              items="{years}" />
          </div>
        </div>
      </div>
    {/if}
    <div
      class="px-5 py-5 bg-white dark:bg-truegray-900 border-t dark:border-truegray-700 flex flex-col xs:flex-row items-center
      xs:justify-between">
      <div class="mt-2 px-2 xs:mt-0 items-center">
        <button
          class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 rounded-l shadow dark:shadow-blue"
          on:click="{submitInvoiceRequest}"
          type="button">
          {title.split(" ")[0]}
        </button>
        <button
          class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 rounded-r shadow dark:shadow-blue"
          on:click="{clearFields}"
          type="button">
          Clear
        </button>
      </div>
    </div>
  </div>
{/if}
