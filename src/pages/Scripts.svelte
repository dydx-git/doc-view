<script>
  import { onMount, onDestroy } from 'svelte';
  import { Router, Link, Route, navigate } from 'svelte-routing';
  import Spinner from '../components/Spinner.svelte';
  import { getData } from '../services/fetchData.js';
  import { submitData } from '../services/postData.js';
  import { calculateReadingTime } from '../helpers/functions';
  import Document from '../components/Document.svelte';
  import Tab from '../components/Tab.svelte';
  import { fly } from 'svelte/transition';
  import { linear } from 'svelte/easing';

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
    fetchData,
    data,
    dataId;

  let openTab = 1;

  let showSaveBtn = false,
    showAddBtn = true;

  let articleBody;
  let articleHeading;

  $: pageTitle = openTab == 1 ? 'Scripts' : 'Email Templates';

  const fetchScriptsList = async () => {
    if (isMounted) {
      fetchList = getData('https://test.dev/script/read');
      [fetchList] = await Promise.all([fetchList]);
      listData = await fetchList.json();
    }
  };

  const fetchEmailTemplatesList = async () => {
    if (isMounted) {
      console.log('I was run');
      fetchList = getData('https://test.dev/email/read');
      [fetchList] = await Promise.all([fetchList]);
      listData = await fetchList.json();
      console.log(listData);
    }
  };

  const fetchScriptData = async (id) => {
    if (isMounted) {
      navigate('write');
      fetchData = getData(`https://test.dev/script/read/${id}`);
      [fetchData] = await Promise.all([fetchData]);
      data = await fetchData.json();
      articleHeading = data.title;
      articleBody = data.content;
      dataId = id;
    }
  };

  const fetchEmailTemplateData = async (id) => {
    if (isMounted) {
      navigate('write');
      fetchData = getData(`https://test.dev/email/read/${id}`);
      [fetchData] = await Promise.all([fetchData]);
      data = await fetchData.json();
      articleHeading = data.title;
      articleBody = data.content;
      dataId = id;
    }
  };

  const createScript = () => {
    articleHeading = '';
    articleBody = '';
    dataId = null;
    showSaveBtn = true;
    showAddBtn = false;
  };

  const handleScriptSave = async () => {
    const postURL = dataId
      ? 'https://test.dev/script/update'
      : 'https://test.dev/script/create';
    submitData(postURL, {
      id: dataId,
      title: articleHeading,
      content: articleBody,
    });
    fetchScriptsList();
    showAddBtn = true;
  };

  const handleEmailTemplateSave = async () => {
    const postURL = dataId
      ? 'https://test.dev/email/update'
      : 'https://test.dev/email/write';
    submitData(postURL, {
      id: dataId,
      title: articleHeading,
      content: articleBody,
    });
    fetchEmailTemplatesList();
    showAddBtn = true;
  };

  const handleKeydown = (e) => {
    if (e.key === 'Escape') {
      createScript();
    }
  };

  const toggleTabs = (tab) => {
    dataId = null;
    openTab = tab;
    switch (openTab) {
      case 1:
        fetchScriptsList();
        break;

      case 2:
        fetchEmailTemplatesList();
        break;
      default:
        break;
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

{#await fetchList && fetchData}
  <Spinner />
{/await}

<div class="container mx-auto px-8">
  <div class="flex flex-wrap">
    <div class="w-full">
      <Tab
        tabsData="{[
          { title: 'Call Scripts', id: 1 },
          { title: 'Email Templates', id: 2 },
        ]}"
        toggleTabs="{toggleTabs}"
        bind:openTab />
    </div>
  </div>
</div>

<Router>
  <Link to="write" />
  <Link to="read" />
  <Route path="read">
    {#if openTab == 1}
      <div
        class="container mx-auto px-8"
        in:fly="{{ x: -300, easing: linear, delay: 100, duration: 300 }}"
        out:fly="{{ x: 1000, duration: 500 }}">
        <div class="w-full border-t dark:border-truegray-700 flex flex-col">
          <main
            class="w-full flex-grow p-6 container mx-auto ml-16 px-4 sm:px-8">
            <div class="flex flex-wrap">
              {#each listData as item}
                <div
                  on:click="{() => fetchScriptData(item.id)}"
                  class="relative shadow dark:shadow-blue md:w-5/12 m-2 bg-truegray-200 dark:bg-truegray-800 block p-4 overflow-hidden rounded-lg cursor-pointer">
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
                      <dt class="text-sm font-medium text-gray-400">
                        Published
                      </dt>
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
    {:else if openTab == 2}
      <div
        class="container mx-auto px-8"
        in:fly="{{ x: -300, easing: linear, delay: 100, duration: 300 }}"
        out:fly="{{ x: 1000, duration: 500 }}">
        <div class="w-full border-t dark:border-truegray-700 flex flex-col">
          <main
            class="w-full flex-grow p-6 container mx-auto ml-16 px-4 sm:px-8">
            <div class="flex flex-wrap">
              {#each listData as item}
                <div
                  on:click="{() => fetchEmailTemplateData(item.id)}"
                  class="relative shadow dark:shadow-blue md:w-5/12 m-2 bg-truegray-200 dark:bg-truegray-800 block p-4 overflow-hidden rounded-lg cursor-pointer">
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
                      <dt class="text-sm font-medium text-gray-400">
                        Published
                      </dt>
                      <dd class="text-xs text-gray-300">
                        {new Date(Date.parse(item?.date))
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
    {/if}
  </Route>

  <Route path="write">
    {#if openTab == 1}
      <Document
        listData="{listData}"
        handleSave="{handleScriptSave}"
        create="{createScript}"
        fetchData="{fetchScriptData}"
        showAddBtn="{showAddBtn}"
        showSaveBtn="{showSaveBtn}"
        placeholder="Script Name"
        bind:articleBody
        bind:articleHeading />
    {:else if openTab == 2}
      <Document
        listData="{listData}"
        handleSave="{handleEmailTemplateSave}"
        create="{createScript}"
        fetchData="{fetchEmailTemplateData}"
        showAddBtn="{showAddBtn}"
        showSaveBtn="{showSaveBtn}"
        placeholder="Email Template Name"
        bind:articleBody
        bind:articleHeading />
    {/if}
  </Route>
</Router>
