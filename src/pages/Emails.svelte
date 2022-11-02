<script>
    import EmailScheduleSendForm from '../components/forms/EmailScheduleSendForm.svelte';
    import DataTable from '../components/datatable/DataTable.svelte';
    import columns from '../components/datatable/column-data/email-schedule';
    import {submitData} from '../services/postData';
    import {getData} from '../services/fetchData';
    import {onMount} from 'svelte';

    let interval,
        repeatSchedule,
        partOfDay,
        repeatOnDay,
        selectedEmailTemplate,
        email,
        clientid;

    let chipMessage;
    let selectedCheckbox;

    let fetchFollowUpSchedules, fetchContactLogs;
    let schedules = [],
        logs = [],
        clients = [];

    const AddNewScheduledEmail = async () => {
        const response = await submitData('https://test.dev/followup/write', {
            frequency: interval,
            interval: repeatSchedule,
            partOfDay,
            weekday: repeatOnDay,
            templateid: selectedEmailTemplate,
            email,
            clientid,
        });
        if (!response.ok) chipMessage = 'Something went wrong';
        else chipMessage = 'Email scheduled successfully';
    };

    const fetchClients = async () => {
        const response = await getData('https://test.dev/followup/ReadClients');
        if (!response.ok) chipMessage = 'Something went wrong';
        else clients = await response.json();
    };

    const getClient = id => {
        const client = clients.find(x => x.id === id);
        return client;
    }

    const fetchData = async (id) => {
        if (!id) return;
        clientid = id;
        const client = getClient(id);
        if (!client?.is_active) {
            client.is_active = true;
            clients = [...clients];
        }
        fetchFollowUpSchedules = getData(`https://test.dev/followup/read/${id}`);
        fetchContactLogs = getData(
            `https://test.dev/followup/readClientContactLogs/${id}`
        );

        [fetchFollowUpSchedules, fetchContactLogs] = await Promise.all([
            fetchFollowUpSchedules,
            fetchContactLogs,
        ]);

        schedules = await fetchFollowUpSchedules.json();
        logs = await fetchContactLogs.json();
    };

    $: console.log(schedules);

    onMount(() => {
        fetchClients();
    });
</script>

<div class="container">
    <div class="py-8">
        <div class="flex">
            <div class="flex-auto w-96">
                <div
                        class="bg-white h-screen overflow-auto dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
                    <div
                            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md leading-tight text-gray-500 uppercase">
                        <h5 class="uppercase text-gray-600">Untracked Clients</h5>
                    </div>
                    <div class="px-1">
                        <ul
                                class="text-left list-none text-lg dark:text-white py-2 font-semibold px-2">
                            {#each clients as client}
                                <li class="flex flex-wrap text-base font-normal">
                                    <p class="text-left w-11/12 truncateTextWider">
                                        <label for="track client">
                                            <input
                                                    type="checkbox"
                                                    class="checkboxComponent"
                                                    checked="{client.is_active}"/>
                                            <span class="ml-2">{client.name}</span>
                                        </label>
                                    </p>
                                    <p class="text-center w-1/12 text-base cursor-pointer"
                                       on:click="{fetchData(client.id)}">
                                        ✏
                                    </p>
                                </li>
                            {/each}
                        </ul>
                    </div>
                </div>
            </div>
            <div class="flex-auto w-full pl-4">
                <EmailScheduleSendForm
                        clients="{clients}"
                        showClientName="{true}"
                        clientid="{clientid}"
                        bind:email
                        bind:timeInterval="{interval}"
                        bind:repeatSchedule
                        bind:partOfDay
                        bind:repeatOnDay
                        bind:selectedEmailTemplate
                        submit="{AddNewScheduledEmail}"/>

                <div class="w-full">
                    <DataTable
                            process="local"
                            columns="{columns}"
                            exportable="{false}"
                            printable="{false}"
                            searchable="{false}"
                            rows="{schedules}"
                            showPageSizeOptions="{false}"/>
                </div>
                <div
                        class="border-t dark:border-truegray-700 w-full flex flex-wrap pt-6">
                    <div class="w-1/2 px-3">
                        <div
                                class="bg-white h-64 overflow-auto fixed-size-card dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
                            <div
                                    class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md leading-tight text-gray-500 uppercase">
                                <h5 class="uppercase text-gray-600">calls logs</h5>
                            </div>
                            <div class="px-1">
                                <ul
                                        class="text-left list-none text-lg dark:text-white py-2 font-semibold px-2">
                                    <li class="flex flex-wrap text-base font-normal">
                                        <p class="text-left w-3/4">
                                            <label class="cursor-pointer">
                                                <input type="checkbox" class="checkboxComponent"/>
                                                Client A
                                            </label>
                                        </p>
                                        <p class="text-center w-1/4 text-base cursor-pointer">✏</p>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div class="w-1/2 px-3">
                        <div
                                class="bg-white h-64 overflow-auto fixed-size-card dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
                            <div
                                    class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md leading-tight text-gray-500 uppercase">
                                <h5 class="uppercase text-gray-600">emails logs</h5>
                            </div>
                            <div class="px-1">
                                <ul
                                        class="text-left list-none text-lg dark:text-white py-2 font-semibold px-2">
                                    <li class="flex flex-wrap text-base font-normal">
                                        <p class="text-left w-3/4">
                                            <label
                                                    class="cursor-pointer"
                                                    class:text-red-600="{false}">
                                                <input type="checkbox" class="checkboxComponent"/>
                                                Client B
                                            </label>
                                        </p>
                                        <p class="text-center w-1/4 text-base cursor-pointer">✏</p>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
