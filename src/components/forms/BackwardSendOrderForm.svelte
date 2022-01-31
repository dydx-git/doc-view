<script>
  import Chip from "@fouita/chip";
  import { fly } from "svelte/transition";
  import { generateAvatar, getTailwindColors } from "../../helpers/functions";

  const removeChip = (position) => {
    if (clientEmail.length == 1) {
      return;
    }
    clientEmail.splice(position, 1);
    clientEmail = [...clientEmail];
  };

  export let clientName = "Loading";
  export let orderAttachmentNames = {};
  export let clientEmail = [];
  export let emailBody = "Loading";
  export let bwdEmailSubject = "Loading";
  export let isClientDefaulter = false;
  export let markDesignCompleted;
  export let submit;

  let allowBulkRename = false,
    showRenameBox = false,
    renameText = "";
  let selectedAttachments = [];

  let showAttachments = false;
  const emailColors = { true: "green", false: "white" };
  const colors = getTailwindColors();

  const handleAttachments = (key) => {
    orderAttachmentNames[key] = orderAttachmentNames[key];
    orderAttachmentNames = { ...orderAttachmentNames };
  };

  const handleAttachmentSelect = (e, key) => {
    if (e.ctrlKey) {
      selectedAttachments.push(key);
      e.target.classList.add("dark:bg-truegray-200");
      e.target.classList.add("bg-truegray-900");
    }
  };

  const handleKeydown = (e) => {
    if (e.key == "F2") {
      showRenameBox = true;
      renameText = orderAttachmentNames[selectedAttachments[0]]
        .split(".")
        .shift();
    } else if (e.key == "Enter") {
      if (renameText) {
        for (const key of selectedAttachments) {
          if (orderAttachmentNames[key]) {
            const ext = orderAttachmentNames[key].split(".").pop();
            if (renameText.toUpperCase() == "*DEL") {
              orderAttachmentNames[key] = "";
            } else {
              orderAttachmentNames[key] = renameText + "." + ext;
            }
          }
        }
      }
      selectedAttachments = [];
      showRenameBox = false;
    }
  };
</script>

<svelte:window on:keydown="{handleKeydown}" />

<section class="mx-auto my-8 w-full max-w-lg">
  <div class="flex justify-between items-center pb-2">
    <div class="flex space-x-4 items-center">
      <div class="h-12 w-12 rounded-full overflow-hidden">
        <img
          src="{generateAvatar(clientName)}"
          loading="lazy"
          class="w-full object-cover" />
      </div>
      <div class="flex flex-col">
        <h3
          class="text-lg text-truegray-900 dark:text-truegray-50 ml-2"
          class:loading="{'Loading' === clientName}">
          {clientName}
        </h3>
        <div class="flex flex-wrap items-end">
          {#each clientEmail.slice(0, clientEmail.length <= 2 ? clientEmail.length : 2) as email, i}
            <Chip
              color="{isClientDefaulter ? 'red' : emailColors[String(i == 0)]}"
              onDelete="{() => removeChip(i)}"
              rounded="full">{email}</Chip>
          {/each}
        </div>
        {#if clientEmail.length > 2}
          <div class="flex items-end">
            {#each clientEmail.slice(2, clientEmail.length + 1) as email, i}
              <Chip
                color="white"
                onDelete="{() => removeChip(i)}"
                rounded="full">{email}</Chip>
            {/each}
          </div>
        {/if}
      </div>
    </div>
  </div>
  <section>
    <h1
      class="text-2xl dark:text-truegray-50 py-2 border-b-2"
      class:loading="{'Loading' === bwdEmailSubject}"
      contenteditable="true"
      bind:innerHTML="{bwdEmailSubject}">
    </h1>
    <article
      class="my-8 text-truegray-900 dark:text-truegray-50"
      class:loading="{'Loading' === emailBody}"
      contenteditable="true"
      bind:innerHTML="{emailBody}">
    </article>
    {#if showAttachments}
      {#if !showRenameBox}
        <ul in:fly="{{ y: 100, duration: 500 }}">
          {#each Object.entries(orderAttachmentNames) as [key, value]}
            {#if orderAttachmentNames[key]}
              <li class="mb-2">
                <div class="flex items-center mb-1">
                  <!-- svelte-ignore a11y-mouse-events-have-key-events -->
                  <div
                    class="bg-{colors[
                      (Math.random() * colors.length) | 0
                    ]}-300 rounded-full text-sm font-semibold h-8 w-8 items-center justify-center flex z-10"
                    class:cursor-pointer="{allowBulkRename}"
                    on:click="{(e) => handleAttachmentSelect(e, key)}"
                    on:mouseover="{(e) =>
                      (allowBulkRename = e.ctrlKey ? true : false)}"
                    on:mouseleave="{(e) => (allowBulkRename = false)}">
                    {value.split(".").pop().toUpperCase()}
                  </div>
                  <div
                    class="flex-1 ml-4 text-lg text-gray-900 dark:text-truegray-50 flex flex-col xs:flex-row xs:justify-between"
                    contenteditable="true"
                    on:blur="{() => handleAttachments(key)}"
                    bind:textContent="{orderAttachmentNames[key]}">
                  </div>
                </div>
              </li>
            {/if}
          {/each}
        </ul>
      {:else}
        <input
          bind:value="{renameText}"
          class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border
            border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none
            focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black"
          type="text"
          placeholder="Rename design here"
          autofocus />
      {/if}
    {:else if Object.keys(orderAttachmentNames).length != 0}
      <ul>
        {#each [...new Set(Object.values(orderAttachmentNames).map((x) => x
                .split(".")
                .shift()))] as value}
          <li class="mb-2">
            <div class="flex items-center mb-1">
              <span
                class="h-6 w-6 dark:text-truegray-50 text-truegray-900 cursor-pointer"
                on:click="{() => (showAttachments = !showAttachments)}">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                  ></path>
                </svg>
              </span>
              <div
                class="flex-1 ml-4 text-lg text-gray-900 dark:text-truegray-50 flex flex-col xs:flex-row xs:justify-between">
                {value}
              </div>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
    <!-- <ul class="flex space-x-4 mt-12">
      <li
        class="w-10 h-10 border rounded-lg p-1 cursor-pointer transition duration-200 text-green-600 hover:bg-blue-100">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 20 20"
          stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1"
            d="M7.629,14.566c0.125,0.125,0.291,0.188,0.456,0.188c0.164,0,0.329-0.062,0.456-0.188l8.219-8.221c0.252-0.252,0.252-0.659,0-0.911c-0.252-0.252-0.659-0.252-0.911,0l-7.764,7.763L4.152,9.267c-0.252-0.251-0.66-0.251-0.911,0c-0.252,0.252-0.252,0.66,0,0.911L7.629,14.566z"
          ></path>
        </svg>
      </li>
    </ul> -->
  </section>
  <section class="mt-6 rounded mb-3">
    <div class="flex items-center justify-end p-2">
      <button
        class="text-sm bg-gray-300 border-none mx-1 hover:bg-gray-400
      font-semibold p-2 shadow dark:shadow-blue rounded"
        on:click="{markDesignCompleted}">✔️ Mark Complete</button>
      <button
        class="text-sm bg-gray-300 border-none hover:bg-gray-400
      font-semibold p-2 shadow dark:shadow-blue rounded"
        on:click="{submit}">📤 Send</button>
    </div>
  </section>
</section>
