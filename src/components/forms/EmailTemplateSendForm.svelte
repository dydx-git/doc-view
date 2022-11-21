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

    const fetchTemplatesData = async () => {
        const fetchEmailTemplate = await getData('https://test.dev/email/read');
        const templateData = await fetchEmailTemplate.json();

        templateData.map((x) =>
            emailTemplates.push({
                label: x.title,
                value: x.id,
            })
        );

        emailTemplates = [...emailTemplates];
    };

    onMount(() => {
        if ($emailTemplatesStore.length === 0)
            fetchTemplatesData();
        else
            emailTemplates = $emailTemplatesStore;
    });
</script>

<form class="container mx-auto py-48 w-full max-w-lg">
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

</form>
