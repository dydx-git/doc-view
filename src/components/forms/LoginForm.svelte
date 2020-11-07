<script>
  import { onMount, onDestroy } from "svelte";
  import Spinner from "../Spinner.svelte";

  export let login;
  export let forgotPassword;

  export let username = "";
  export let password = "";

  export let isUsernameEmpty;
  export let isFormInvalid;

  export let title = "Login";

  let isUsernameDirty,
    isPasswordDirty = false;

  $: isUsernameEmpty = username.length < 1 ? true : false;
  $: isPasswordEmpty = password.length < 1 ? true : false;

  $: isFormInvalid = isUsernameEmpty || isPasswordEmpty;
</script>

<form class="container mx-auto my-48 w-full max-w-lg">
  <div>
    <h2
      class="text-2xl my-6 font-semibold leading-tight"
      class:loading="{'Authenticating' === title}">
      {title}
    </h2>
  </div>
  <div class="flex flex-wrap -mx-3 mb-6">
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <input
        bind:value="{username}"
        class="appearance-none block w-full text-gray-900 border
        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none
        focus:bg-white focus:border-blue-600"
        type="text"
        placeholder="Username"
        on:focus="{() => (isUsernameDirty = true)}" />
      {#if isUsernameDirty && isUsernameEmpty}
        <p class="text-red-500 text-xs italic">Please fill out this field.</p>
      {/if}
    </div>
    <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
      <input
        bind:value="{password}"
        class="appearance-none block w-full text-gray-900 border
        border-black-900 rounded py-3 px-4 leading-tight focus:outline-none
        focus:bg-white focus:border-blue-600"
        type="password"
        placeholder="Password"
        on:focus="{() => (isPasswordDirty = true)}" />
      {#if isPasswordDirty && isPasswordEmpty}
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
        on:click="{login}"
        type="button">
        Login
      </button>
      <button
        class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
        py-2 px-4 rounded-r shadow"
        on:click="{forgotPassword}"
        type="button">
        Forgot Password
      </button>
    </div>
  </div>
</form>

<style>
  .loading {
    font-size: 30px;
  }

  .loading:after {
    overflow: hidden;
    display: inline-block;
    vertical-align: bottom;
    -webkit-animation: ellipsis steps(4, end) 900ms infinite;
    animation: ellipsis steps(4, end) 900ms infinite;
    content: "\2026"; /* ascii code for the ellipsis character */
    width: 0px;
  }

  @keyframes ellipsis {
    to {
      width: 1.25em;
    }
  }

  @-webkit-keyframes ellipsis {
    to {
      width: 1.25em;
    }
  }
</style>
