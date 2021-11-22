<script>
  import Chip from "@fouita/chip";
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
  export let note;
  export let markDesignCompleted;
  export let submit;

  let showAttachments = false;
  const colors = getTailwindColors();

  const handleAttachments = (key) => {
    orderAttachmentNames[key] = orderAttachmentNames[key];
  };
</script>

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
        <h3 class="text-lg text-truegray-900 dark:text-truegray-50 ml-2"
        class:loading="{'Loading' === clientName}"
        >
          {clientName}
        </h3>
        <div class="flex flex-wrap items-end">
          {#each clientEmail.slice(0, clientEmail.length <= 2 ? clientEmail.length : 2) as email, i}
            <Chip
              color="{colors[(Math.random() * colors.length) | 0]}"
              onDelete="{() => removeChip(i)}"
              rounded="full">{email}</Chip>
          {/each}
        </div>
        {#if clientEmail.length > 2}
          <div class="flex items-end">
            {#each clientEmail.slice(2, clientEmail.length + 1) as email, i}
              <Chip
                color="{colors[(Math.random() * colors.length) | 0]}"
                onDelete="{() => removeChip(i)}"
                rounded="full">{email}</Chip>
            {/each}
          </div>
        {/if}
      </div>
    </div>
  </div>
  <section>
    <h1 class="text-2xl dark:text-truegray-50 py-2 border-b-2"
    class:loading="{'Loading' === bwdEmailSubject}" contenteditable="true" bind:innerHTML={bwdEmailSubject}>
    </h1>
    <article class="my-8 text-truegray-900 dark:text-truegray-50"
    class:loading="{'Loading' === emailBody}" contenteditable="true" bind:innerHTML={emailBody}>
    </article>
    {#if showAttachments}
      <ul>
        {#each Object.entries(orderAttachmentNames) as [key, value]}
          <li class="mb-2">
            <div class="flex items-center mb-1">
              <div
                class="bg-{colors[
                  (Math.random() * colors.length) | 0
                ]}-300 rounded-full text-sm font-semibold h-8 w-8 items-center justify-center flex z-10">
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
        {/each}
      </ul>
    {:else if Object.keys(orderAttachmentNames).length != 0}
      <ul>
        {#each [...new Set(Object.values(orderAttachmentNames).map((x) => x
                .split(".")
                .shift()))] as value}
          <li class="mb-2">
            <div class="flex items-center mb-1">
              <span class="h-6 w-6 dark:text-truegray-300 text-truegray-600">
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
    <textarea
      class="w-full bg-truegray-50 dark:bg-truegray-800 dark:text-truegray-100 p-2 rounded-xl"
      placeholder="Add a note here"
      rows="3" bind:value={note}></textarea>
      {#if Object.keys(orderAttachmentNames).length !== 0}
        <button
          class="h-6 w-6 mt-3 dark:text-truegray-50 text-truegray-900"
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
        </button>
      {/if}
    <div class="flex items-center justify-end p-2"
    class:-mt-10="{clientName !== "Loading"}">
      <button
        class="text-sm bg-gray-300 border-none mx-1 hover:bg-gray-400
      text-gray-800 font-semibold p-2 shadow dark:shadow-blue rounded"
      on:click="{markDesignCompleted}"
        >✔️ Mark Complete</button>
      <button
        class="text-sm bg-gray-300 border-none hover:bg-gray-400
      text-gray-800 font-semibold p-2 shadow dark:shadow-blue rounded"
      on:click="{submit}"
        >📤 Send</button>
    </div>
  </section>
</section>
