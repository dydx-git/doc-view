<script>
  import { onMount, onDestroy } from "svelte";
  import { Router, Link, Route } from "svelte-routing";
  import Spinner from "../components/Spinner.svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import { calculateReadingTime } from "../helpers/functions";

  let isMounted;

  let chipMessage;
  let mildError,
    severeError,
    infoMsg,
    warnMsg,
    actionSuccess,
    internalSuccess = false;

  let fetchList,
    listData = [],
    fetchScript,
    scriptData;

  let articleBodyInputRef, articleBody;
  let articleHeadingInputRef, articleHeading;

  let pageTitle = "Generate Invoice";

  const fetchScriptsList = async () => {
    if (isMounted) {
      fetchList = getData("https://test.dev/script/read");
      [fetchList] = await Promise.all([fetchList]);
      listData = await fetchList.json();
    }
  };

  const fetchScriptData = async (id) => {
    if (isMounted) {
      fetchScript = getData("https://test.dev/script/read/id");
      [fetchScript] = await Promise.all([fetchScript]);
      scriptData = await fetchScript.json();
    }
  };

  onMount(() => {
    isMounted = true;
    fetchScriptsList();
  });
</script>

<svelte:head>
  <title>{pageTitle}</title>
</svelte:head>

{#await fetchList}
  <Spinner />
{/await}

<Router>
  <Link to="write" />
  <Link to="read" />

  <Route path="read">
    <div class="w-full flex flex-col">
      <div class="w-full border-t dark:border-truegray-700 flex flex-col">
        <main class="w-full flex-grow p-6 container mx-auto px-4 sm:px-8">
          <h2 class="text-2xl dark:text-white font-semibold leading-tight">
            Scripts
          </h2>
          <div class="flex flex-wrap -mx-3">
            {#each listData as item}
              <!-- svelte-ignore a11y-missing-attribute -->
              <a
                class="relative shadow dark:shadow-blue md:w-5/12 m-6 bg-truegray-200 dark:bg-truegray-800 block p-8 overflow-hidden rounded-lg cursor-pointer"
                on:click="{() => fetchScriptData(item.id)}">
                <div class="justify-between sm:flex">
                  <div>
                    <h5 class="text-xl font-bold text-gray-100">
                      {item.title}
                    </h5>
                    <p class="mt-1 text-xs font-medium text-gray-400">
                      By admin
                    </p>
                  </div>
                </div>

                <div class="mt-4 sm:pr-8">
                  <p class="text-sm text-gray-200">
                    {item.content}...
                  </p>
                </div>

                <dl class="flex mt-6">
                  <div class="flex flex-col-reverse">
                    <dt class="text-sm font-medium text-gray-400">Published</dt>
                    <dd class="text-xs text-gray-300">
                      {new Date(Date.parse(item.date))
                        .toISOString()
                        .substring(0, 10)}
                    </dd>
                  </div>

                  <div class="flex flex-col-reverse ml-3 sm:ml-6">
                    <dt class="text-sm font-medium text-gray-400">
                      Reading time
                    </dt>
                    <dd class="text-xs text-gray-300">
                      {calculateReadingTime(item.content)} minutes
                    </dd>
                  </div>
                </dl>
              </a>
            {/each}
          </div>
        </main>
      </div>
    </div>
  </Route>
  <Route path="write">
    <div class="grid gap-2 grid-cols-5 grid-rows-3 my-4 mx-56">
      <span
        class="leading-5 font-medium text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 dark:bg-truegray-700 rounded-full py-1 px-3 hidden xl:flex items-center"
        >Article Title</span>
      <span
        class="leading-5 font-medium text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 dark:bg-truegray-700 rounded-full py-1 px-3 hidden xl:flex items-center"
        >Article Title</span>
      <span
        class="leading-5 font-medium text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 dark:bg-truegray-700 rounded-full py-1 px-3 hidden xl:flex items-center"
        >Article Title</span>
      <span
        class="leading-5 font-medium text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 dark:bg-truegray-700 rounded-full py-1 px-3 hidden xl:flex items-center"
        >Article Title</span>
      <span
        class="leading-5 font-medium text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 dark:bg-truegray-700 rounded-full py-1 px-3 hidden xl:flex items-center"
        >Article Title</span>
      <span
        class="leading-5 font-medium text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 dark:bg-truegray-700 rounded-full py-1 px-3 hidden xl:flex items-center"
        >Article Title</span>
      <span
        class="leading-5 font-medium text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 dark:bg-truegray-700 rounded-full py-1 px-3 hidden xl:flex items-center"
        >Article Title</span>
      <span
        class="leading-5 font-medium text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 dark:bg-truegray-700 rounded-full py-1 px-3 hidden xl:flex items-center"
        >Article Title</span>
    </div>
    <div class="container mx-auto max-w-screen-lg">
      <input
        bind:value="{articleHeading}"
        bind:this="{articleHeadingInputRef}"
        class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border
            border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none my-2
            focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black"
        type="text"
        placeholder="Script Name" />
      <div
        bind:this="{articleBodyInputRef}"
        bind:innerHTML="{articleBody}"
        class="overflow-auto appearance-none block w-full text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black h-screen"
        contenteditable="true"
        placeholder="Script Content">
      </div>
      <button
        class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold float-right my-4
            py-2 px-4 rounded-md shadow dark:shadow-blue focus:shadow-lg border-none dark:focus:text-white focus:text-black"
        on:click="{handleSave}"
        id="submit"
        type="button">
        Save
      </button>
    </div>
  </Route>
</Router>
