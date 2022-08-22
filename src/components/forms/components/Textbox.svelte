<script>
import { onMount } from "svelte";



  export let text;
  export let text1;
  export let emails2;
  export let phone1;
  export let address1;
  export let isTextboxDirty;
  export let showError = false;
  export let isAutoFocus = false;
  export let placeholder;
  export let additionalClasses = '';

  let ref;

  onMount(() => {
    if (isAutoFocus) ref.focus();
  });
</script>

<input
  bind:this={ref}
  bind:value={text}
  class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black {additionalClasses}"
  type="text"
  placeholder="{placeholder}"
  on:focus="{() => (isTextboxDirty = true)}" />
{#if isTextboxDirty && showError}
  <p class="text-red-500 text-xs italic">Please fill out this field.</p>
{/if}



<!-- ------------------------------------------------------------------------------------------------------------- -->
 <input
        bind:this={ref}
        bind:value={text1}
        class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black"
        type="text"
        placeholder="placeholder"
        on:focus="{() => (isTextboxDirty = true)}"
        autofocus />
      {#if isTextboxDirty && showError}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}


      <input
      bind:value="{emails2}"
      class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black"
      type="text"
      placeholder="Email Address"
      on:focus="{() => (isTextDirty = true)}" />
    {#if isTextDirty && isTextInvalid}
      <p class="text-red-500 text-xs italic">
        Please enter a correct email address.
      </p>
    {/if}

    <input
        bind:value="{phone1}"
        class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black"
        type="text"
        placeholder="(XXX) XXX-XXXX"
        on:focus="{() => (iTextboxDirty = true)}" />
      {#if isTextboxDirty && isTextboxEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}

    <input
        bind:value="{address1}"
        class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black"
        type="text"
        placeholder="Street Address, City, Zipcode, State"
        on:focus="{() => (isTextboxDirty = true)}" />
      {#if isTextboxDirty && isTextboxEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    