<script>
  import { onMount, onDestroy } from "svelte";
  import Select from "../select/Select.svelte";
  import Spinner from "../Spinner.svelte";
  import Timeline from "../Timeline.svelte";
  import { getData } from "../../services/fetchData.js";
  import { clientsStore, vendorsStore, pricesStore } from "./stores/index2";
  import Switch from "../Switch.svelte";
  import Datepicker from "svelte-calendar";

  export let submit;
  export let cancel = () => (showForm = false);

  export let showForm = false;
  export let rush;
  export let title = "Form";
  export let orderId;
  export let orderName;
  export let suggestedPrice;
  export let timestamp;

  $: selectedDate = timestamp ? new Date(timestamp) : new Date();

  let price;
  let startDate = new Date(2019, 12, 1);

  const dateFormat = "#{M} #{j}";
  let revisionData;
  let isMounted;
  let allPromises;

  $: clientsData = $clientsStore;
  $: vendorsData = $vendorsStore;
  $: pricesData = $pricesStore;

  $: if (!isPriceEmpty) {
    suggestedPrice = price;
  } else if (
    !isClientEmpty &&
    pricesData &&
    selectedClient in pricesData &&
    title !== "Edit Order"
  ) {
    suggestedPrice = pricesData[selectedClient];
  } else if (title !== "Edit Order") {
    suggestedPrice = " Price";
  }

  if (title === "Edit Order") {
    price = suggestedPrice;
  }

  // form validation
  export let isFormInvalid;

  let isOrderNameDirty = false;
  let isPriceDirty = false;
  $: isOrderNameEmpty = orderName.length < 1 ? true : false;
  $: isPriceEmpty = (!price || price.length < 1) && price != 0 ? true : false;

  let isClientSelectDirty = false;
  let isVendorSelectDirty = false;

  $: isClientEmpty = selectedClient == null ? true : false;

  $: isVendorEmpty = selectedVendor == null ? true : false;

  $: isFormInvalid =
    isOrderNameEmpty || isNaN(suggestedPrice) || isClientEmpty || isVendorEmpty;

  // validation portion complete

  const fetchRevision = () => {
    if (isMounted && orderId) {
      const fetchRevision = getData(
        `https://doc-api.test/revision/read/${orderId}`
      );

      (async function () {
        revisionData = await fetchRevision;
      })();
    }
  };

  const fetchData = () => {
    if (
      isMounted &&
      $clientsStore.length === 0 &&
      $vendorsStore.length === 0 &&
      $pricesStore.length === 0
    ) {
      const fetchClients = getData("https://doc-api.test/entity/read/client");
      const fetchVendors = getData("https://doc-api.test/entity/read/vendor");
      const fetchPrices = getData("https://doc-api.test/client/price");

      allPromises = Promise.all([fetchClients, fetchVendors, fetchPrices]);

      (async function () {
        $clientsStore = await fetchClients;
        $vendorsStore = await fetchVendors;
        $pricesStore = await fetchPrices;
      })();
    }
    fetchRevision();
  };

  export let selectedClient;

  export let selectedVendor;

  const handleKeydown = (e) => {
    if (e.key === "Escape") {
      cancel();
    }
  };

  onMount(() => {
    isMounted = true;
    fetchData();
    console.log("the form was mounted");
  });

  onDestroy(() => {
    isMounted = false;
  });

  $: console.log(selectedDate);
</script>

<svelte:window on:keydown="{handleKeydown}" />

{#await allPromises}
  <Spinner />
{/await}

<form class="container mx-auto my-48 w-full max-w-lg">
  <div>
    <h2 class="text-2xl my-6 font-semibold leading-tight">{title}</h2>
  </div>
  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <input
        bind:value="{orderName}"
        class="appearance-none block w-full text-gray-900 border
          border-black-900 rounded py-3 px-4 leading-tight focus:outline-none
          focus:bg-white focus:border-blue-600"
        type="text"
        placeholder="Order Name"
        on:focus="{() => (isOrderNameDirty = true)}"
        autofocus />
      {#if isOrderNameDirty && isOrderNameEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>

    <div class="w-full md:w-1/2 px-3">
      <Datepicker
        selected="{selectedDate}"
        start="{startDate}"
        dayHighlightedBackgroundColor="#e20074"
        dayHighlightedTextColor="#fff">
        <input
          class="appearance-none block w-32 text-gray-900 border border-black-900 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
          placeholder="{selectedDate}" />
      </Datepicker>
    </div>
  </div>
  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <Select
        items="{clientsData}"
        bind:selectedItemId="{selectedClient}"
        on:focus="{() => (isClientSelectDirty = true)}"
        placeholder="Select Client" />
      {#if isClientSelectDirty && isClientEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
    <div class="w-full md:w-1/2 px-3">
      <input
        bind:value="{price}"
        class="appearance-none block w-32 text-gray-900 border border-black-900
          rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white
          focus:border-gray-500"
        type="number"
        placeholder="${suggestedPrice}"
        on:focus="{() => (isPriceDirty = true)}" />
      {#if isPriceDirty && isPriceEmpty && isNaN(suggestedPrice)}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
  </div>
  <div class="flex flex-wrap -mx-3 mb-2">
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <Select
        items="{vendorsData}"
        bind:selectedItemId="{selectedVendor}"
        on:focus="{() => (isVendorSelectDirty = true)}"
        placeholder="Select Vendor" />
      {#if isVendorSelectDirty && isVendorEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <div class="my-1 mb-2">
        <Switch bind:checked="{rush}" id="rushSwitch" text="Rush?" />
      </div>
    </div>
  </div>
  <div
    class="px-5 py-5 bg-white border-t flex flex-col xs:flex-row items-center
      xs:justify-between">
    <div class="mt-2 px-2 xs:mt-0 items-center">
      <button
        class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 rounded-l shadow"
        on:click="{submit}"
        type="button">
        {title.split(' ')[0]}
      </button>
      <button
        class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 rounded-r shadow"
        on:click="{cancel}"
        type="button">
        Cancel
      </button>
    </div>
  </div>

  {#if revisionData && title == 'Edit Order'}
    <div class="flex mb-6">
      <div class="w-full">
        <Timeline revisionData="{revisionData}" orderId="{orderId}" />
      </div>
    </div>
  {/if}
</form>
