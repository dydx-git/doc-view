<script>
  import Select from "svelte-select";
  import Checkbox from "svelte-checkbox";

  export let submit;
  export let cancel = () => (showForm = false);

  export let showForm = false;
  export let title = "Form";

  export let clientName;
  export let email;
  export let phone;
  export let address;
  export let selectedPaymentMethod;
  export let selectedCompany;
  export let selectedEmployee;

  // form validation
  export let isFormInvalid;

  let isClientNameDirty = false;
  let isEmailDirty = false;
  let isPhoneDirty = false;
  let isAddressDirty = false;
  let isPaymentMethodDirty = false;
  let isCompanyDirty = false;
  let isEmployeeDirty = false;

  $: isClientNameEmpty = clientName.length < 1 ? true : false;
  $: isEmailInvalid = !validateEmail(email);
  $: isPhoneEmpty = phone.length < 1 ? true : false;
  $: isAddressEmpty = address.length < 1 ? true : false;

  let isPaymentMethodFocused = false;
  let isCompanyFocused = false;
  let isEmployeeFocused = false;

  $: isPaymentMethodEmpty =
    !isPaymentMethodFocused &&
    isPaymentMethodDirty &&
    selectedPaymentMethod == null
      ? true
      : false;

  $: isCompanyEmpty =
    !isCompanyFocused && isCompanyDirty && selectedCompany == null
      ? true
      : false;

  $: isEmployeeEmpty =
    !isEmployeeFocused && isEmployeeDirty && selectedEmployee == null
      ? true
      : false;

  $: if (isPaymentMethodFocused) isPaymentMethodDirty = true;
  $: if (isCompanyFocused) isCompanyDirty = true;
  $: if (isEmployeeFocused) isEmployeeDirty = true;

  $: isFormInvalid =
    isClientNameEmpty ||
    isPhoneEmpty ||
    isEmailEmpty ||
    isAddressEmpty ||
    isPaymentMethodEmpty ||
    isCompanyEmpty ||
    isEmployeeEmpty;

  function validateEmail(value) {
    return (
      (value &&
        !!value.match(
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        )) ||
      false
    );
  }
  // end form validation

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
        bind:value="{clientName}"
        class="appearance-none block w-full text-gray-900 border
        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none
        focus:bg-white focus:border-blue-600"
        type="text"
        placeholder="Client Name"
        on:focus="{() => (isClientNameDirty = true)}" />
      {#if !isClientNameFocused && isClientNameDirty && isClientNameEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
    <div class="w-full md:w-1/2 px-3">
      <input
        bind:value="{email}"
        class="appearance-none block w-32 text-gray-900 border border-black-900
        rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white
        focus:border-gray-500"
        type="number"
        placeholder="Email Address"
        on:focus="{() => (isPriceDirty = true)}" />
      {#if !isEmployeeFocused && isEmailDirty && isEmailInvalid}
        <p class="text-red-500 text-xs italic">
          Please enter a correct email address.
        </p>
      {/if}
    </div>
  </div>
  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <Select
        items="{paymentMethods}"
        bind:selectedValue="{selectedPaymentMethod}"
        bind:isFocused="{isPaymentMethodFocused}"
        placeholder="Select Payment Method" />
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
        bind:isFocused="{isCompanyFocused}"
        placeholder="Select Vendor" />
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
