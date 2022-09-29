<script>
  import { onMount, onDestroy } from 'svelte';
  import { Router, Link, Route, navigate } from 'svelte-routing';
  import Spinner from '../components/Spinner.svelte';
  import { getData } from '../services/fetchData.js';
  import { submitData } from '../services/postData.js';
  import { calculateReadingTime } from '../helpers/functions';
  import Document from '../components/Document.svelte';

  let isMounted;

  export let showSpinner;
  $: showSpinner = fetchList && fetchScript;

  export let chipMessage;
  export let mildError,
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

  let showSaveBtn = false,
    showAddBtn = true;

  let articleBody;
  let articleHeading;

  let pageTitle = 'Scripts';

  const fetchScriptsList = async () => {
    if (isMounted) {
      fetchList = getData('https://test.dev/script/read');
      [fetchList] = await Promise.all([fetchList]);
      listData = await fetchList.json();
    }
  };

  const fetchScriptData = async (id) => {
    if (isMounted) {
      navigate('write');
      fetchScript = getData(`https://test.dev/script/read/${id}`);
      [fetchScript] = await Promise.all([fetchScript]);
      scriptData = await fetchScript.json();
      articleHeading = scriptData.title;
      articleBody = scriptData.content;
      scriptId = id;
    }
  };

  const createScript = () => {
    articleHeading = '';
    articleBody = '';
    scriptId = null;
    showSaveBtn = true;
    showAddBtn = false;
  };

  const handleSave = async () => {
    const postURL = scriptId
      ? 'https://test.dev/script/update'
      : 'https://test.dev/script/create';
    submitData(postURL, {
      id: scriptId,
      title: articleHeading,
      content: articleBody,
    });
    fetchScriptsList();
    showAddBtn = true;
  };

  const handleKeydown = (e) => {
    if (e.key === 'Escape') {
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
              <div
                on:click="{() => fetchScriptData(item.id)}"
                class="relative shadow dark:shadow-blue md:w-5/12 m-6 bg-truegray-200 dark:bg-truegray-800 block p-8 overflow-hidden rounded-lg cursor-pointer">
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
              </div>
            {/each}
          </div>
        </main>
      </div>
    </div>
  </Route>

  <Route path="write">
    <Document
      listData="{listData}"
      handleSave="{handleSave}"
      create="{createScript}"
      fetchData="{fetchScriptData}"
      showAddBtn="{showAddBtn}"
      showSaveBtn="{showSaveBtn}"
      bind:articleBody
      bind:articleHeading />
  </Route>
</Router>
