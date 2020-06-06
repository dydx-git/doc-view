<script>
  import Select from "svelte-select";
  import Checkbox from "svelte-checkbox";

  export let submit;
  export let cancel = () => (showForm = false);

  export let showForm = false;
  export let rush;
  export let title = "Form";
  export let orderName;
  export let price;

  // for validation
  let isOrderNameInvalid = false;
  let isPriceEmpty = false;

  let isClientFocused = false;
  let isVendorFocused = false;
  let isClientSelectDirty = false;
  let isVendorSelectDirty = false;

  export let isFormInvalid;

  $: isFormInvalid =
    isOrderNameInvalid ||
    isPriceEmpty ||
    isClientEmpty ||
    isVendorEmpty ||
    !isClientSelectDirty ||
    !isVendorSelectDirty;

  $: isClientEmpty =
    !isClientFocused && isClientSelectDirty && selectedClient == null
      ? true
      : false;

  $: isVendorEmpty =
    !isVendorFocused && selectedVendor == null && isVendorSelectDirty
      ? true
      : false;

  $: if (isClientFocused) isClientSelectDirty = true;
  $: if (isVendorFocused) isVendorSelectDirty = true;

  let handleSelectClient = selectedVal => console.log(selectedClient);

  let clients = [
    { value: "chocolate", label: "🍫 Chocolate", group: "Sweet" },
    { value: "pizza", label: "🍕 Pizza", group: "Savory" },
    { value: "cake", label: "🎂 Cake", group: "Sweet" },
    { value: "cookies", label: "🍪 Cookies", group: "Savory" },
    { value: "ice-cream", label: "🍦 Ice Cream", group: "Sweet" }
  ];

  export let selectedClient;

  let vendors = [
    { value: "chocolate", label: "🍫 Chocolate", group: "Sweet" },
    { value: "pizza", label: "🍕 Pizza", group: "Savory" },
    { value: "cake", label: "🎂 Cake", group: "Sweet" },
    { value: "cookies", label: "🍪 Cookies", group: "Savory" },
    { value: "ice-cream", label: "🍦 Ice Cream", group: "Sweet" }
  ];

  export let selectedVendor;

  const validate = () => {
    if (orderName.length < 1) isOrderNameInvalid = true;
  };

  const handleKeydown = e => {
    if (e.key === "Escape") {
      cancel();
    }
  };
</script>

<svelte:window on:keydown="{handleKeydown}" />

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
        on:blur="{() => {
          if (orderName.length < 1) isOrderNameInvalid = true;
        }}"
        on:focus="{() => (isOrderNameInvalid = false)}" />
      {#if isOrderNameInvalid}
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
        placeholder="Price"
        on:blur="{() => {
          if (price.length < 1) isPriceEmpty = true;
        }}"
        on:focus="{() => (isPriceEmpty = false)}" />
      {#if isPriceEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
  </div>
  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <Select
        items="{clients}"
        bind:selectedValue="{selectedClient}"
        bind:isFocused="{isClientFocused}"
        on:select="{handleSelectClient}"
        placeholder="Select Client" />
      {#if isClientEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
  </div>
  <div class="flex flex-wrap -mx-3 mb-2">
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <Select
        items="{vendors}"
        bind:selectedValue="{selectedVendor}"
        bind:isFocused="{isVendorFocused}"
        placeholder="Select Vendor"
        on:blur="{() => {
          if (selectedVendor.value < 1) isVendorEmpty = true;
        }}"
        on:focus="{() => console.log('got focus')}" />
      {#if isVendorEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <div class="flex mb-2">
        <div class="w-1/12> my-1">
          <Checkbox size="2rem" bind:checked="{rush}" />
        </div>
        <div class="w-1/12 my-1 mx-2 text-xl">
          <label>Rush?</label>
        </div>
      </div>
    </div>
  </div>
  <div
    class="px-5 py-5 bg-white border-t flex flex-col xs:flex-row items-center
    xs:justify-between ">
    <div class="mt-2 px-2 xs:mt-0 items-center">
      <button
        class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
        py-2 px-4 rounded-l shadow"
        on:click="{submit}"
        type="button">
        Add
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

</form>
