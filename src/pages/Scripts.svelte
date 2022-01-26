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
              <a
                class="relative shadow dark:shadow-blue md:w-5/12 m-6 bg-truegray-200 dark:bg-truegray-800 block p-8 overflow-hidden rounded-lg"
                on:click="{() => fetchScriptData(item.id)}">
                <div class="justify-between sm:flex">
                  <div>
                    <h5 class="text-xl font-bold text-gray-100">
                      Building a SaaS product as a software developer
                    </h5>
                    <p class="mt-1 text-xs font-medium text-gray-400">
                      By admin
                    </p>
                  </div>
                </div>

                <div class="mt-4 sm:pr-8">
                  <p class="text-sm text-gray-200">
                    Lorem ipsum dolor sit, amet consectetur adipisicing elit. At
                    velit illum provident a, ipsa maiores deleniti consectetur
                    nobis et eaque.
                  </p>
                </div>

                <dl class="flex mt-6">
                  <div class="flex flex-col-reverse">
                    <dt class="text-sm font-medium text-gray-400">Published</dt>
                    <dd class="text-xs text-gray-300">31st June, 2021</dd>
                  </div>

                  <div class="flex flex-col-reverse ml-3 sm:ml-6">
                    <dt class="text-sm font-medium text-gray-400">
                      Reading time
                    </dt>
                    <dd class="text-xs text-gray-300">
                      {calculateReadingTime("test variable")} minutes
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
  <Route path="write" />
</Router>
