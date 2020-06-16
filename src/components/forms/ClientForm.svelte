<script>
  import { onMount, onDestroy } from "svelte";
  import { getData } from "../../services/fetchData.js";
  import Spinner from "../Spinner.svelte";
  import Select from "../select/Select.svelte";
  import Checkbox from "svelte-checkbox";

  export let submit;
  export let cancel = () => (showForm = false);

  export let showForm = false;
  export let title = "Form";

  export let clientName = "";
  export let email = "";
  export let phone = "";
  export let address = "";
  export let selectedPaymentMethod;
  export let selectedCompany;
  export let selectedEmployee;

  let isMounted;
  let clientsData;
  let vendorsData;
  let employeesData;
  let companiesData;
  let allPromises;

  let paymentMethods = [
    { value: "pp", label: "PayPal" },
    { value: "cc", label: "Credit Card" },
    { value: "ch", label: "Check" },
    { value: "tc", label: "Not Available" },
  ];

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
    isEmailInvalid ||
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

  const fetchData = () => {
    if (isMounted) {
      let fetchClients = getData("http://localhost/doc-api/entity/read/client");
      let fetchVendors = getData("http://localhost/doc-api/entity/read/vendor");
      let fetchEmployees = getData(
        "http://localhost/doc-api/entity/read/employee"
      );
      let fetchCompanies = getData(
        "http://localhost/doc-api/entity/read/company"
      );

      allPromises = Promise.all([
        fetchClients,
        fetchVendors,
        fetchEmployees,
        fetchCompanies,
      ]);
      (async function () {
        clientsData = await fetchClients;
        vendorsData = await fetchVendors;
        employeesData = await fetchEmployees;
        companiesData = await fetchCompanies;
      })();
    }
  };

  const handleKeydown = (e) => {
    if (e.key === "Escape") {
      cancel();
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

<svelte:window on:keydown="{handleKeydown}" />

{#await allPromises}
  <Spinner />
{/await}

<form class="container mx-auto my-48 w-full max-w-lg">
  <div>
    <h2 class="text-2xl my-6 font-semibold leading-tight">{title}</h2>
  </div>
  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full md:w-2/5 px-3 mb-6 md:mb-0">
      <input
        bind:value="{clientName}"
        class="appearance-none block w-full text-gray-900 border
        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none
        focus:bg-white focus:border-blue-600"
        type="text"
        placeholder="Client Name"
        on:focus="{() => (isClientNameDirty = true)}" />
      {#if isClientNameDirty && isClientNameEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
    <div class="w-full md:w-3/5 px-3 mb-6 md:mb-0">
      <input
        bind:value="{email}"
        class="appearance-none block text-gray-900 border border-black-900
        rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white
        focus:border-gray-500 w-full"
        type="text"
        placeholder="Email Address"
        on:focus="{() => (isEmailDirty = true)}" />
      {#if isEmailDirty && isEmailInvalid}
        <p class="text-red-500 text-xs italic">
          Please enter a correct email address.
        </p>
      {/if}
    </div>
  </div>

  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full md:w-3/5 px-3 mb-6 md:mb-0">
      <input
        bind:value="{phone}"
        class="appearance-none block w-full text-gray-900 border
        border-black-900 rounded pb-3 pt-2 px-4 leading-tight focus:outline-none
        focus:bg-white focus:border-blue-600"
        type="text"
        placeholder="(XXX) XXX-XXXX"
        on:focus="{() => (isPhoneDirty = true)}" />
      {#if isPhoneDirty && isPhoneEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
    <div class="w-full md:w-2/5 px-3 mb-6 md:mb-0">
      <Select
        items="{paymentMethods}"
        bind:selectedValue="{selectedPaymentMethod}"
        bind:isFocused="{isPaymentMethodFocused}"
        placeholder="Select Payment Method" />
      {#if isPaymentMethodDirty && isPaymentMethodEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
  </div>

  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full px-3 mb-6 md:mb-0">
      <input
        bind:value="{address}"
        class="appearance-none block w-full text-gray-900 border
        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none
        focus:bg-white focus:border-blue-600"
        type="text"
        placeholder="Street Address, City, Zipcode, State"
        on:focus="{() => (isAddressDirty = true)}" />
      {#if isAddressDirty && isAddressEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
  </div>

  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <Select
        items="{employeesData}"
        bind:selectedValue="{selectedEmployee}"
        bind:isFocused="{isEmployeeFocused}"
        placeholder="Select Employee" />
      {#if isEmployeeDirty && isEmployeeEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <Select
        items="{companiesData}"
        bind:selectedValue="{selectedCompany}"
        bind:isFocused="{isCompanyFocused}"
        placeholder="Select Company" />
      {#if isCompanyDirty && isCompanyEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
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
