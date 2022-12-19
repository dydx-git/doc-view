\
<script>
  import { onMount, onDestroy } from 'svelte';
  import { Router, Link, Route } from 'svelte-routing';
  import { getData } from '../services/fetchData.js';
  import { submitData } from '../services/postData.js';
  import Chip from '../components/Chip.svelte';
  import columns from '../components/datatable/column-data/invoice.js';
  import Datatable from '../components/datatable/DataTable.svelte';
  import {appTheme} from '../stores/index';
  import { linear } from 'svelte/easing';
  import { fly, fade } from 'svelte/transition';
  import Select from '../components/select/Select.svelte';
  import Switch from '../components/Switch.svelte';
  import { downloadPDF, getMonthName } from '../helpers/functions';

  let isMounted;
  export let showSpinner;
  $: showSpinner = fetchInvoices;

  let invoiceMode = false;
  let invoiceMnemonic = {};
  (invoiceMnemonic[false] = 'D'), (invoiceMnemonic[true] = 'S');
  let invoiceToAll = false;
  $: sendInvoiceToAll = invoiceMnemonic[invoiceMode] === 'S' && invoiceToAll;
  $: invoiceModeSwitchText =
    invoiceMnemonic[invoiceMode] === 'S' ? 'Email Invoice' : 'Download Invoice';
  $: invoiceToAllSwitchText = sendInvoiceToAll
    ? 'Email invoices to everyone'
    : 'Email Invoice to: ';

  const now = new Date();

  let selectedMonth = now.getMonth();
  let selectedYear = now.getFullYear();
  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];
  const thisYear = new Date().getUTCFullYear();
  const yearsArray = Array(thisYear - (thisYear - 3))
    .fill('')
    .map((v, idx) => thisYear - idx)
    .sort();
  const years = [];
  yearsArray.forEach((year) => {
    years.push({ label: String(year), value: year });
  });

  $: showGenRevenueBtn =
    (now.getDate() <= 8 || now.getDate() > 25) &&
    selectedClient == null &&
    invoiceMnemonic[invoiceMode] != 'S';
  $: selectedMonth = selectedMonth == 0 ? 12 : selectedMonth;

  let selectedClient;
  let clientsData = [];
  let fetchClients;
  let isClientSelectDirty = false;

  $: isClientEmpty = selectedClient == null;
  $: selectedClientName =
    selectedClient == null
      ? 'a specific client'
      : clientsData.filter((item) => item.value == selectedClient)[0]['label'];

  export let chipMessage;
  export let mildError,
    severeError,
    infoMsg,
    warnMsg,
    actionSuccess,
    internalSuccess = false;

  let title = 'Generate Invoice';
  let invoicesData;
  let fetchInvoices;
  let company;
  let tableTitle;
  let sortable = false;
  let showInvoiceControls = false;

  let companyToName = {
    bww: 'Buffalo',
    itec: 'iTec',
    thread: 'Thread'
  };

  $: pageTitle = `Collections: ${companyToName[company] ?? 'Generate'}`;

  const setcompany = () => {
    if (typeof window !== 'undefined') {
      let url = window.location.href.toString();
      company = url.substring(url.lastIndexOf('/') + 1);
      const now = new Date();
      if (company in companyToName)
        tableTitle =
          companyToName[company] +
          `'s Collection of ${getMonthName(
            now.getMonth() - 1
          )} ${now.getFullYear()}`;
      else if (company === 'all')
        tableTitle = 'Total Collection Across Companies';
      else tableTitle = 'Pending Collections Across Companies';
    }
  };

  const fetchInvoicesData = async () => {
    if (isMounted) {
      fetchInvoices = getData('https://test.dev/invoice/read/' + company);
      [fetchInvoices] = await Promise.all([fetchInvoices]);
      invoicesData = await fetchInvoices.json();
    }
  };
  const fetchClientsData = async () => {
    if (clientsData.length) return;

    fetchClients = getData('https://test.dev/entity/read/client');
    [fetchClients] = await Promise.all([fetchClients]);
    clientsData = await fetchClients.json();
  };

  const handleRowClick = (e) => {
    let elementName = e.detail.target.name;
    if (!elementName) {
      elementName = e.detail.target.getAttribute('name');
    }
    switch (elementName) {
      case 'statusChangeBtn':
        (async () => {
          const response = await submitData(
            'https://test.dev/invoice/updateStatus',
            {
              id: e.detail.row.id
            }
          );

          if (response.ok) {
            chipMessage = 'Status updated';
            actionSuccess = true;
            fetchInvoicesData();
          }
        })();

        break;

      case 'sendThankYouEmailBtn':
        (async () => {
          const response = await submitData(
            'https://test.dev/invoice/sendThankYouForPaymentEmail',
            {
              id: e.detail.row.id
            }
          );

          if (response.ok) {
            const eventBtn = e.detail.target.closest('button');
            if (eventBtn.classList.contains('slide-in')) {
              eventBtn.classList.remove('slide-in');
              eventBtn.classList.add('slide-out');
            }
            chipMessage = 'Thank you email sent!';
            actionSuccess = true;
            fetchInvoicesData();
          }
        })();

        break;

      case 'sendInvoiceReminderEmailBtn':
        (async () => {
          const response = await submitData(
            'https://test.dev/invoice/sendPaymentReminder',
            {
              id: e.detail.row.clientid,
              date: e.detail.row.date
            }
          );

          if (response.ok) {
            const eventBtn = e.detail.target.closest('button');
            if (eventBtn.classList.contains('slide-in')) {
              eventBtn.classList.remove('slide-in');
              eventBtn.classList.add('slide-out');
            }
            chipMessage = 'Reminder email sent!';
            actionSuccess = true;
            fetchInvoicesData();
          }
        })();

        break;
    }
  };

  $: if (company == 'gen') {
    showInvoiceControls = true;
    fetchClientsData();
  } else {
    showInvoiceControls = false;
  }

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
        'https://test.dev/invoice/sendAllInvoicesPDF'
      );
      if (response.ok) {
        chipMessage = 'Invoices are now being sent to clients';
        actionSuccess = true;
      } else {
        chipMessage = 'Something went wrong';
        severeError = true;
      }
    } else {
      downloadPDF('https://test.dev/invoice/sendInvoicePDF', {
        client: selectedClient,
        date: monthYear,
        mode: invoiceMnemonic[invoiceMode]
      });
      chipMessage = 'The Invoice PDF should download momentarily';
      actionSuccess = true;
    }
  };

  const generateRevenue = async () => {
    const response = await getData('https://test.dev/revenue/write');
    if (response.ok) {
      chipMessage = 'Revenue succesfully generated';
      internalSuccess = true;
    }
  };

  const writeGoals = async () => {
    const response = await getData('https://test.dev/goal/write');
    if (response.ok) {
      chipMessage = 'Goals succesfully evaluated';
      internalSuccess = true;
    }
  };

  onMount(() => {
    isMounted = true;
    setcompany();
    if (company !== 'gen') {
      fetchInvoicesData();
    }
  });

  onDestroy(() => {
    isMounted = false;
  });

  $: if (invoiceMnemonic[invoiceMode] === 'S') {
    title = 'Send Invoice';
  } else {
    title = 'Download Invoice';
  }
</script>

<svelte:head>
  <title>{pageTitle}</title>
</svelte:head>

<Router>
  <Link to='gen' />
  <Link to='bww' />
  <Link to='itec' />
  <Link to='thread' />
  <Link to='pending' />
  <Link to='all' />

  <Route path='gen'>
    <p class='hidden'>{setcompany()}</p>
  </Route>
  <Route path='bww'>
    <p class='hidden'>{setcompany()} {fetchInvoicesData()}</p>
  </Route>
  <Route path='itec'>
    <p class='hidden'>{setcompany()} {fetchInvoicesData()}</p>
  </Route>
  <Route path='thread'>
    <p class='hidden'>{setcompany()} {fetchInvoicesData()}</p>
  </Route>
  <Route path='pending'>
    <p class='hidden'>{setcompany()} {fetchInvoicesData()}</p>
  </Route>
  <Route path='all'>
    <p class='hidden'>{setcompany()} {fetchInvoicesData()}</p>
  </Route>
</Router>

{#if !showInvoiceControls}
  <div>


    <div>
      <Datatable
        sortable='{sortable}'
        title='{tableTitle}'
        rows='{invoicesData}'
        columns='{columns}'
        process='local'
        on:row-click='{handleRowClick}'
        columnToCustomize='Status'
        customizedTargetColor="{{
          Late: {
            light: 'yellow',
            dark: 'darkOrange',
            icon: `<path fill="none" d="M11.088,2.542c0.063-0.146,0.103-0.306,0.103-0.476c0-0.657-0.534-1.19-1.19-1.19c-0.657,0-1.19,0.533-1.19,1.19c0,0.17,0.038,0.33,0.102,0.476c-4.085,0.535-7.243,4.021-7.243,8.252c0,4.601,3.73,8.332,8.332,8.332c4.601,0,8.331-3.73,8.331-8.332C18.331,6.562,15.173,3.076,11.088,2.542z M10,1.669c0.219,0,0.396,0.177,0.396,0.396S10.219,2.462,10,2.462c-0.22,0-0.397-0.177-0.397-0.396S9.78,1.669,10,1.669z M10,18.332c-4.163,0-7.538-3.375-7.538-7.539c0-4.163,3.375-7.538,7.538-7.538c4.162,0,7.538,3.375,7.538,7.538C17.538,14.957,14.162,18.332,10,18.332z M10.386,9.26c0.002-0.018,0.011-0.034,0.011-0.053V5.24c0-0.219-0.177-0.396-0.396-0.396c-0.22,0-0.397,0.177-0.397,0.396v3.967c0,0.019,0.008,0.035,0.011,0.053c-0.689,0.173-1.201,0.792-1.201,1.534c0,0.324,0.098,0.625,0.264,0.875c-0.079,0.014-0.155,0.043-0.216,0.104l-2.244,2.244c-0.155,0.154-0.155,0.406,0,0.561s0.406,0.154,0.561,0l2.244-2.242c0.061-0.062,0.091-0.139,0.104-0.217c0.251,0.166,0.551,0.264,0.875,0.264c0.876,0,1.587-0.711,1.587-1.587C11.587,10.052,11.075,9.433,10.386,9.26z M10,11.586c-0.438,0-0.793-0.354-0.793-0.792c0-0.438,0.355-0.792,0.793-0.792c0.438,0,0.793,0.355,0.793,0.792C10.793,11.232,10.438,11.586,10,11.586z">
      </path>`,
      name: 'statusChangeBtn',
      },
      Due: {
      light: 'red',
      dark: 'rose',
      icon: `<path fill="none" d="M5.229,6.531H4.362c-0.239,0-0.434,0.193-0.434,0.434c0,0.239,0.194,0.434,0.434,0.434h0.868c0.24,0,0.434-0.194,0.434-0.434C5.663,6.724,5.469,6.531,5.229,6.531 M10,6.531c-1.916,0-3.47,1.554-3.47,3.47c0,1.916,1.554,3.47,3.47,3.47c1.916,0,3.47-1.555,3.47-3.47C13.47,8.084,11.916,6.531,10,6.531 M11.4,11.447c-0.071,0.164-0.169,0.299-0.294,0.406c-0.124,0.109-0.27,0.191-0.437,0.248c-0.167,0.057-0.298,0.09-0.492,0.098v0.402h-0.35v-0.402c-0.21-0.004-0.352-0.039-0.527-0.1c-0.175-0.064-0.324-0.154-0.449-0.27c-0.124-0.115-0.221-0.258-0.288-0.428c-0.068-0.17-0.1-0.363-0.096-0.583h0.664c-0.004,0.259,0.052,0.464,0.169,0.613c0.116,0.15,0.259,0.229,0.527,0.236v-1.427c-0.159-0.043-0.268-0.095-0.425-0.156c-0.157-0.061-0.299-0.139-0.425-0.235C8.852,9.752,8.75,9.631,8.672,9.486C8.594,9.34,8.556,9.16,8.556,8.944c0-0.189,0.036-0.355,0.108-0.498c0.072-0.144,0.169-0.264,0.292-0.36c0.122-0.097,0.263-0.17,0.422-0.221c0.159-0.052,0.277-0.077,0.451-0.077V7.401h0.35v0.387c0.174,0,0.29,0.023,0.445,0.071c0.155,0.047,0.29,0.118,0.404,0.212c0.115,0.095,0.206,0.215,0.274,0.359c0.067,0.146,0.103,0.315,0.103,0.508H10.74c-0.007-0.201-0.06-0.354-0.154-0.46c-0.096-0.106-0.199-0.159-0.408-0.159v1.244c0.174,0.047,0.296,0.102,0.462,0.165c0.167,0.063,0.314,0.144,0.443,0.241c0.128,0.099,0.23,0.221,0.309,0.366c0.077,0.146,0.116,0.324,0.116,0.536C11.509,11.092,11.473,11.283,11.4,11.447 M18.675,4.795H1.326c-0.479,0-0.868,0.389-0.868,0.868v8.674c0,0.479,0.389,0.867,0.868,0.867h17.349c0.479,0,0.867-0.389,0.867-0.867V5.664C19.542,5.184,19.153,4.795,18.675,4.795M1.76,5.664c0.24,0,0.434,0.193,0.434,0.434C2.193,6.336,2,6.531,1.76,6.531S1.326,6.336,1.326,6.097C1.326,5.857,1.52,5.664,1.76,5.664 M1.76,14.338c-0.24,0-0.434-0.195-0.434-0.434c0-0.24,0.194-0.434,0.434-0.434s0.434,0.193,0.434,0.434C2.193,14.143,2,14.338,1.76,14.338 M18.241,14.338c-0.24,0-0.435-0.195-0.435-0.434c0-0.24,0.194-0.434,0.435-0.434c0.239,0,0.434,0.193,0.434,0.434C18.675,14.143,18.48,14.338,18.241,14.338 M18.675,12.682c-0.137-0.049-0.281-0.08-0.434-0.08c-0.719,0-1.302,0.584-1.302,1.303c0,0.152,0.031,0.297,0.08,0.434H2.981c0.048-0.137,0.08-0.281,0.08-0.434c0-0.719-0.583-1.303-1.301-1.303c-0.153,0-0.297,0.031-0.434,0.08V7.318c0.136,0.049,0.28,0.08,0.434,0.08c0.718,0,1.301-0.583,1.301-1.301c0-0.153-0.032-0.298-0.08-0.434H17.02c-0.049,0.136-0.08,0.28-0.08,0.434c0,0.718,0.583,1.301,1.302,1.301c0.152,0,0.297-0.031,0.434-0.08V12.682z M18.241,6.531c-0.24,0-0.435-0.194-0.435-0.434c0-0.24,0.194-0.434,0.435-0.434c0.239,0,0.434,0.193,0.434,0.434C18.675,6.336,18.48,6.531,18.241,6.531 M9.22,8.896c0,0.095,0.019,0.175,0.058,0.242c0.039,0.066,0.088,0.124,0.148,0.171c0.061,0.047,0.13,0.086,0.21,0.115c0.079,0.028,0.11,0.055,0.192,0.073V8.319c-0.21,0-0.322,0.044-0.437,0.132C9.277,8.54,9.22,8.688,9.22,8.896 M15.639,12.602h-0.868c-0.239,0-0.434,0.195-0.434,0.434c0,0.24,0.194,0.436,0.434,0.436h0.868c0.24,0,0.434-0.195,0.434-0.436C16.072,12.797,15.879,12.602,15.639,12.602 M10.621,10.5c-0.068-0.052-0.145-0.093-0.23-0.124c-0.086-0.031-0.123-0.06-0.212-0.082v1.374c0.209-0.016,0.332-0.076,0.465-0.186c0.134-0.107,0.201-0.281,0.201-0.516c0-0.11-0.02-0.202-0.062-0.277C10.743,10.615,10.688,10.551,10.621,10.5"></path>`,
      name: 'statusChangeBtn',
    },
      Paid: {
      light: 'green',
      dark: 'teal',
      icon: `<path fill="none" d="M7.197,16.963H7.195c-0.204,0-0.399-0.083-0.544-0.227l-6.039-6.082c-0.3-0.302-0.297-0.788,0.003-1.087
							C0.919,9.266,1.404,9.269,1.702,9.57l5.495,5.536L18.221,4.083c0.301-0.301,0.787-0.301,1.087,0c0.301,0.3,0.301,0.787,0,1.087
							L7.741,16.738C7.596,16.882,7.401,16.963,7.197,16.963z"></path>`,
      name: 'statusChangeBtn',
    },
      }}">
      <div slot='action-button'>
        <button
          class='border-none rounded-l'
          title='Refresh'
          on:click='{() => {
            fetchInvoicesData();
          }}'>
          <img
            class='h-10 w-10'
            src='/img/icons/{$appTheme}/refresh.svg'
            alt='' />
        </button>
      </div>
      </Datatable>
    </div>
  </div>
{:else}
  <div class='container mx-auto px-4 sm:px-8 py-8 w-1/2'>
    <div>
      <h2 class='text-2xl dark:text-white font-semibold leading-tight my-2'>
        {title}
        {#if showGenRevenueBtn}
          or
          <button
            class='text-xl bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 ml-2 rounded shadow dark:shadow-blue'
            on:click='{() => generateRevenue() && writeGoals()}'
            type='button'>
            Generate Revenue
          </button>
        {/if}
      </h2>
    </div>
    <div class='flex flex-wrap mb-6'>
      <div class='w-full md:w-1/2 px-3 mb-6 md:mb-0'>
        <div class='my-1 mb-2'>
          <Switch
            id='invoiceModeSwitch'
            text='{invoiceModeSwitchText}'
            bind:checked='{invoiceMode}' />
        </div>
      </div>
      {#if invoiceMnemonic[invoiceMode] === 'S'}
        <div
          class='w-full md:w-1/2 px-3 mb-6 md:mb-0'
          in:fly='{{ x: -300, easing: linear, duration: 50 }}'
          out:fly='{{ x: -300, duration: 50 }}'>
          <div class='my-1 mb-2'>
            <Switch
              id='invoiceAllSwitch'
              text='{invoiceToAllSwitchText}'
              offText='{`${invoiceToAllSwitchText} ${selectedClientName}`}'
              bind:checked='{invoiceToAll}' />
          </div>
        </div>
      {/if}
    </div>
    {#if !sendInvoiceToAll}
      <div
        in:fade='{{ y: -300, easing: linear, duration: 100 }}'
        out:fade='{{ y: -300, duration: 100 }}'>
        <div class='flex flex-wrap mb-6'>
          <div class='w-full md:w-1/2 px-3 mb-6 md:mb-0'>
            <Select
              items='{clientsData}'
              discouragedItemHint='Deprec'
              bind:selectedItemId='{selectedClient}'
              on:focus='{() => (isClientSelectDirty = true)}'
              placeholder='Select Client' />
            {#if isClientSelectDirty && isClientEmpty}
              <p class='text-red-500 text-xs italic'>
                Please fill out this field.
              </p>
            {/if}
          </div>
        </div>
        <div class='flex flex-wrap mb-6'>
          <div class='w-full md:w-1/3 px-3 mb-6 md:mb-0'>
            <Select
              placeholder='Select Month'
              bind:selectedItemId='{selectedMonth}'
              items='{months}' />
          </div>
          <div class='w-full md:w-2/3 mb-6 md:mb-0'>
            <Select
              placeholder='Year'
              width='23%'
              bind:selectedItemId='{selectedYear}'
              items='{years}' />
          </div>
        </div>
      </div>
    {/if}
    <div
      class='px-5 py-5 border-t dark:border-truegray-700 flex flex-col xs:flex-row items-center
      xs:justify-between'>
      <div class='mt-2 px-2 xs:mt-0 items-center'>
        <button
          class='text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 rounded-l shadow dark:shadow-blue'
          on:click='{submitInvoiceRequest}'
          type='button'>
          {title.split(' ')[0]}
        </button>
        <button
          class='text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 rounded-r shadow dark:shadow-blue'
          on:click='{clearFields}'
          type='button'>
          Clear
        </button>
      </div>
    </div>
  </div>
{/if}
