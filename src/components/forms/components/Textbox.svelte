<script>
import { onMount } from "svelte";


  export let text;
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