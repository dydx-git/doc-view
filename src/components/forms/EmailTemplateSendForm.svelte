<script>
    import Textbox from "./components/Textbox.svelte";
    import {onMount} from "svelte";
    import {emailTemplatesStore} from "./stores/index2";
    import {getData} from "../../services/fetchData";
    import Select from "../select/Select.svelte";

    export let title = "Send Email Template";
    export let email = "";

    let emailTemplates = [];
    let isEmailDirty = false;
    let isEmailValid = false;
    let selectedEmailTemplate;
    let variables;
    let Send;
    let Cancel;

    $: if (selectedEmailTemplate) variables = emailTemplates.find(temp => temp.value == selectedEmailTemplate)?.variables;

    const fetchTemplatesData = async () => {
        const fetchEmailTemplate = await getData('https://test.dev/email/read');
        const templateData = await fetchEmailTemplate.json();

        templateData.map((x) =>
            emailTemplates.push({
                label: x.title,
                value: x.id,
                variables: x?.variables
            })
        );

        emailTemplates = [...emailTemplates];
        $emailTemplatesStore = emailTemplates;
    };

    const isEven = i => i % 2 === 0;

    onMount(() => {
        if ($emailTemplatesStore.length === 0)
            fetchTemplatesData();
        else
            emailTemplates = $emailTemplatesStore;
    });
</script>

<form class="px-10 w-3/4">
    <div>
        <h2
                class="text-2xl dark:text-white my-6 font-semibold leading-tight">
            {title}
        </h2>
    </div>
    <div class="flex flex-wrap -mx-3 mb-6">
        <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            <Textbox
                    bind:isTextboxDirty="{isEmailDirty}"
                    bind:text="{email}"
                    isAutoFocus="{true}"
                    placeholder="Username"
                    showError="{isEmailValid}"/>
        </div>
        <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            <Select
                    bind:selectedItemId="{selectedEmailTemplate}"
                    items="{emailTemplates}"
                    placeholder="Email Template"/>
        </div>
    </div>
    <div class="flex flex-wrap pt-6 border-t dark:border-truegray-700">
        {#if variables}
            {#each Object.entries(variables) as [raw, parsed], i}
                <div class="w-1/2" class:pr-2={isEven(i)} class:pl-2={!isEven(i)}>
                    <Textbox label="{parsed.key}" text="{parsed.value}" placeholder="{parsed.key}"/>
                </div>
            {/each}
        {/if}
    </div>
    <div class="ml-96 pl-64">
      <button
      class=" text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
      py-2 px-4 shadow dark:shadow-blue focus:shadow-lg border-none dark:focus:text-white focus:text-black"
      on:click="{Send}"
      id="Send"
      type="button">
      Send
    </button>

    <button
            class=" text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
              py-2 px-4 shadow dark:shadow-blue focus:shadow-lg border-none dark:focus:text-white focus:text-black"
            on:click="{Cancel}"
            id="Cancel"
            type="button">
            Cancel
          </button>
    </div>
</form>
