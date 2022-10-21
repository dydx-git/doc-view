<script>
    import EmailScheduleSendForm from '../components/forms/EmailScheduleSendForm.svelte';
    import {getData} from '../services/fetchData';
    import {submitData} from '../services/postData';
    import {onMount} from "svelte";

    let interval,
        repeatSchedule,
        partOfDay,
        repeatOnDay,
        selectedEmailTemplate,
        email,
        clientid = 700;

    let chipMessage;

    let fetchFollowUpSchedules, fetchContactLogs, fetchClients;
    let schedules = [], logs = [], clients = [];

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

    const fetchData = async () => {
        fetchFollowUpSchedules = getData(
            `https://test.dev/followup/read/${clientid}`
        );
        fetchContactLogs = getData(
            `https://test.dev/followup/readClientContactLogs/${clientid}`
        );
        fetchClients = getData(
            'https://test.dev/followup/readClients'
        );

        [fetchFollowUpSchedules, fetchContactLogs, fetchClients] = await Promise.all([
            fetchFollowUpSchedules,
            fetchContactLogs,
            fetchClients
        ]);

        schedules = await fetchFollowUpSchedules.json();
        logs = await fetchContactLogs.json();
        clients = await fetchClients.json();
    };

    onMount(() => {
        fetchData();
    });
</script>

<div class="container">
    <div class="py-8">
        <div class="flex">
            <div class="flex-auto w-64">
                <div class="bg-white h-64 overflow-auto fixed-size-card dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
                    <div class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md leading-tight text-gray-500 uppercase">
                        <h5 class="uppercase text-gray-600">Untracked Clients</h5>
                    </div>
                    <div class="px-1">
                        <ul class="text-left list-none text-lg dark:text-white py-2 font-semibold px-2">
                            {#each clients as client}
                                <li class="flex flex-wrap text-base font-normal">
                                    <p class="text-left w-3/4">
                                        <label class="cursor-pointer">
                                            <input type="checkbox" class="checkboxComponent" checked="{client.is_active}" />
                                            {client.name}
                                        </label>
                                    </p>
                                    <p class="text-center w-1/4 text-base cursor-pointer">✏</p>
                                </li>
                            {/each}
                        </ul>
                    </div>
                </div>
            </div>
            <div class="flex-auto w-full pl-4">
                <EmailScheduleSendForm
                        showClientName="{true}"
                        clientid="{clientid}"
                        bind:email
                        bind:timeInterval="{interval}"
                        bind:repeatSchedule
                        bind:partOfDay
                        bind:repeatOnDay
                        bind:selectedEmailTemplate
                        submit="{AddNewScheduledEmail}"/>
                <div
                        class="appearance-none block w-70 text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded m-7 h-fit leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black">
                    <div class="flex flex-wrap my-6 ml-1 pb-6">
                        <!-- <div class="w-11/12 px-3 py-2 mb-6">
                        <EmailScheduleSendForm
                          showClientName="{false}"
                          isDisabled="{true}" />
                      </div> -->
                        <div class="w-1/12 px-3 mt-6 text-2xl">
                            <span class="cursor-pointer">🗑️</span>
                        </div>
                        <div class="border-t dark:border-truegray-700 w-full mx-8 flex flex-wrap pt-6">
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
                                                        <input type="checkbox" class="checkboxComponent" />
                                                        Client A
                                                    </label>
                                                </p>
                                                <p class="text-center w-1/4 text-base cursor-pointer">
                                                    ✏
                                                </p>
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
                                                <p class="text-center w-1/4 text-base cursor-pointer">
                                                    ✏
                                                </p>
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
    </div>
</div>
