<script>
  import { onMount, onDestroy } from "svelte";
  import { Router, Link, Route } from "svelte-routing";
  import NavLink from "../components/nav/NavLink.svelte";
  import Spinner from "../components/Spinner.svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import { calculateReadingTime } from "../helpers/functions";
  import { usernameStore } from "../components/forms/stores/index";
  import { linear } from "svelte/easing";
  import { fly } from "svelte/transition";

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
    scriptData,
    scriptId;

  $: isWriteAllowed = $usernameStore == "admin";

  let showSaveBtn = false,
    showAddBtn = true;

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

  $: if (articleBodyInputRef)
    articleBodyInputRef.contentEditable = isWriteAllowed;
  $: if (articleHeadingInputRef)
    articleHeadingInputRef.contentEditable = isWriteAllowed;

  const fetchScriptData = async (id) => {
    if (isMounted) {
      console.log("I was called with parameter: " + id);
      fetchScript = getData(`https://test.dev/script/read/${id}`);
      [fetchScript] = await Promise.all([fetchScript]);
      scriptData = await fetchScript.json();
      articleHeading = scriptData.title;
      articleBody = scriptData.content;
      scriptId = id;
    }
  };

  const createScript = () => {
    articleHeading = "";
    articleBody = "";
    scriptId = null;
    showSaveBtn = true;
    showAddBtn = false;
  };

  const handleSave = async () => {
    const postURL = scriptId
      ? "https://test.dev/script/update"
      : "https://test.dev/script/create";
    submitData(postURL, {
      id: scriptId,
      title: articleHeading,
      content: articleBody,
    });
    fetchScriptsList();
    showAddBtn = true;
  };

  const handleKeydown = (e) => {
    if (e.key === "Escape") {
      createScript();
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

<svelte:window on:keydown="{handleKeydown}" />

{#await fetchList}
  <Spinner />
{/await}

<Router>
  <Link to="write" />
  <Link to="read" />

  <Route path="read">
    <div
      class="w-full flex flex-col"
      in:fly="{{ x: -300, easing: linear, delay: 100, duration: 300 }}"
      out:fly="{{ x: 1000, duration: 500 }}">
      <div class="w-full border-t dark:border-truegray-700 flex flex-col">
        <main class="w-full flex-grow p-6 container mx-auto px-4 sm:px-8">
          <h2 class="text-2xl dark:text-white font-semibold leading-tight">
            Scripts
          </h2>
          <div class="flex flex-wrap -mx-3">
            {#each listData as item}
              <NavLink
                to="{`write/${item.id}`}"
                externalClasses="relative shadow dark:shadow-blue md:w-5/12 m-6 bg-truegray-200 dark:bg-truegray-800 block p-8 overflow-hidden rounded-lg cursor-pointer">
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
              </NavLink>
            {/each}
          </div>
        </main>
      </div>
    </div>
  </Route>
  <Route path="write/:id" let:params>
    <div
      in:fly="{{ x: -300, easing: linear, delay: 100, duration: 300 }}"
      out:fly="{{ x: 1000, duration: 500 }}">
      {#if params.id}
        <p class="hidden">{fetchScriptData(params.id)}</p>
      {/if}
      <div class="flex justify-center items-center my-4 mx-56">
        {#each listData as item}
          <!-- svelte-ignore a11y-missing-attribute -->
          <p
            class="leading-5 font-medium cursor-pointer text-center text-truegray-800 dark:text-truegray-200 bg-truegray-300 hover:bg-truegray-400 dark:bg-truegray-700 dark:hover:bg-truegray-600 rounded-full py-1 mx-2 px-3 items-center"
            on:click="{() => fetchScriptData(item.id)}">
            {item.title}
          </p>
        {/each}
      </div>
      <div
        class="container mx-auto max-w-screen-lg border-t dark:border-truegray-700">
        {#if isWriteAllowed}
          {#if showAddBtn}
            <p
              class="leading-5 font-medium cursor-pointer text-center text-blue-100 transition-colors duration-150 bg-blue-600 focus:shadow-outline shadow dark:shadow-blue hover:bg-blue-700 rounded-full my-2 py-1 px-3 float-right"
              on:click="{createScript}">
              Add new
            </p>
          {/if}
          {#if (showSaveBtn && articleHeading) || (articleHeading && articleBody)}
            <p
              class="leading-5 font-medium cursor-pointer text-center text-blue-100 transition-colors duration-150 bg-green-600 focus:shadow-outline shadow dark:shadow-blue hover:bg-green-700 rounded-full my-2 mx-2 py-1 px-3 float-right"
              on:click="{handleSave}">
              Save
            </p>
          {/if}
        {/if}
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
      </div>
    </div>
  </Route>
</Router>
