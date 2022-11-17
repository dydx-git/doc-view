<script>
    import {onDestroy, onMount} from 'svelte';
    import Select from '../select/Select.svelte';
    import Spinner from '../Spinner.svelte';
    import Timeline from '../Timeline.svelte';
    import Textbox from './components/Textbox.svelte';
    import {fade, fly} from 'svelte/transition';
    import {getData} from '../../services/fetchData.js';
    import {
        clientsStore,
        perStitchClientsStore,
        pricesStore,
        sendMailonVendorChangeStore,
        vendorsStore,
    } from './stores/index2';
    import {getTextboxSupportedTypes, getTimeDifferenceFromNow,} from '../../helpers/functions';
    import Switch from '../Switch.svelte';

    export let submit;
    export let cancel = () => (showForm = false);

    export let sendMailToVendor = $sendMailonVendorChangeStore;
    const vendorSelectCustomIconClickHandler = (sendToggle) => {
        $sendMailonVendorChangeStore = sendToggle;
    };

    const mailSendSvgEmbed = `
  <svg
    xmlns="http://www.w3.org/2000/svg"
    stroke="black"
    fill="currentColor"
    viewBox="0 0 48 48">
      <path
        d="M24 25.29L4.02 14.5C4.28 11.42 6.86 9 10 9h28c3.14 0 5.72 2.42 5.98 5.5L24 25.29zM23.76 28.48C22.64 30.4 22 32.62 22 35c0 2.16.53 4.2 1.47 6H10c-3.31 0-6-2.69-6-6V17.89l19.29 10.43C23.44 28.4 23.6 28.46 23.76 28.48zM44 17.89v7.74c-2.04-1.97-4.73-3.28-7.72-3.56L44 17.89zM46 35c0 6.075-4.925 11-11 11s-11-4.925-11-11 4.925-11 11-11S46 28.925 46 35zM42.707 35.293l-3-3c-.391-.391-1.023-.391-1.414 0s-.391 1.023 0 1.414L39.586 35H31.17c-1.14 0-2.112-.849-2.167-1.892-.029-.556.165-1.083.546-1.484C29.931 31.222 30.446 31 31 31c1.103 0 2 .897 2 2 0 .553.448 1 1 1s1-.447 1-1c0-2.206-1.794-4-4-4-1.092 0-2.15.454-2.902 1.247-.763.804-1.15 1.857-1.092 2.967C27.117 35.337 28.946 37 31.17 37h8.416l-1.293 1.293c-.391.391-.391 1.023 0 1.414C38.488 39.902 38.744 40 39 40s.512-.098.707-.293l3-3C43.098 36.316 43.098 35.684 42.707 35.293z">
      </path>
  </svg>`;

    export let showForm = false;
    export let rush, superRush;
    export let title = 'Form';
    export let orderId;
    export let orderName;
    export let suggestedPrice;
    export let selectedDate;
    export let pctAmountPaid;
    export let isDesignFromServer;
    export let orderStatus;
    export let isPPTPrice;

    export let chipMessage;
    export let actionSuccess = false;

    let forceAllDirty = false;

    export let disableActionButton = false;

    let price,
        isPriceTypeSetExplicitly = false;

    let fetchClients, fetchVendors, fetchPrices, fetchPerStitchClients;
    let revisionData;
    let rfcMsgId;
    let isMounted;

    const priceTypeEnum = {flatrate: '💲', ppts: '🧵'};
    Object.freeze(priceTypeEnum);
    let priceType;

    $: isPPTPrice = priceType == priceTypeEnum.ppts;

    $: clientsData = $clientsStore;
    $: vendorsData = $vendorsStore;
    $: pricesData = $pricesStore;
    $: perStitchClientsData = $perStitchClientsStore;

    $: isPPTClient = Object.keys(perStitchClientsData).includes(selectedClient);

    $: if (isPPTClient && !isPriceTypeSetExplicitly) {
        if (suggestedPrice > 1000 || price > 1000) priceType = priceTypeEnum.ppts;
        else priceType = priceTypeEnum.flatrate;

        if (
            (suggestedPrice && suggestedPrice.toString().includes('.')) ||
            (price && price.toString().includes('.'))
        )
            priceType = priceTypeEnum.flatrate;
        else priceType = priceTypeEnum.ppts;
    } else if (!isPriceTypeSetExplicitly) {
        priceType = priceTypeEnum.flatrate;
    }

    $: if (orderName.toLowerCase().includes('fullback') && isNaN(price)) {
        suggestedPrice = ' Price';
    }

    $: if (!isPriceEmpty) {
        suggestedPrice = price;
    } else if (
        !isClientEmpty &&
        pricesData &&
        selectedClient in pricesData &&
        !orderName.toLowerCase().includes('fullback') &&
        title !== 'Edit Order'
    ) {
        suggestedPrice = pricesData[selectedClient];
    } else if (title !== 'Edit Order') {
        suggestedPrice = ' Price';
    }

    if (title === 'Edit Order') {
        price = suggestedPrice;
    }

    // form validation
    export let isFormInvalid;

    let isOrderNameDirty = false;
    let isPriceDirty = false;
    let isPctAmountPaidDirty = false;
    $: isOrderNameEmpty = orderName.length < 1 ? true : false;
    $: isPriceEmpty = (!price || price.length < 1) && price != 0 ? true : false;
    $: isPctValid = pctAmountPaid < 0 || pctAmountPaid >= 100 ? false : true;

    let isClientSelectDirty = false;
    let isVendorSelectDirty = false;

    $: isClientEmpty = selectedClient == null ? true : false;

    $: isVendorEmpty = selectedVendor == null ? true : false;

    $: isFormInvalid =
        isOrderNameEmpty || isNaN(suggestedPrice) || isClientEmpty || isVendorEmpty;

    $: if (isFormInvalid && forceAllDirty) {
        isOrderNameDirty = true;
        isPriceDirty = true;
    }

    $: isPatch = title === 'Edit Order' && /patch|piece|pcs/i.test(orderName);

    // validation portion complete

    const fetchRevisionData = async () => {
        if (!isMounted || !orderId) return;
        const fetchRevision = await getData(
            `https://test.dev/revision/read/${orderId}`
        );

        revisionData = await fetchRevision.json();
    };

    const fetchRfcMsgId = async () => {
        if (!isMounted || !orderId || !isDesignFromServer) return;
        const fetchRfcMsg = await getData(
            `https://test.dev/order/getRfcMsgId/${orderId}/true`
        );

        rfcMsgId = await fetchRfcMsg.json();
        rfcMsgId = rfcMsgId.replaceAll("+", "%2B");
    };

    const forceSuggest = async () => {
        getData(`https://test.dev/order/forceSuggest/${orderId}`);
        chipMessage = 'Design will be available for Send in a bit.';
        actionSuccess = true;
        cancel();
    };

    const fetchData = async () => {
        if (
            isMounted &&
            $clientsStore.length === 0 &&
            $vendorsStore.length === 0 &&
            $pricesStore.length === 0
        ) {
            fetchClients = getData('https://test.dev/entity/read/client');
            fetchVendors = getData('https://test.dev/entity/read/vendor');
            fetchPrices = getData('https://test.dev/client/price');
            fetchPerStitchClients = getData(
                'https://test.dev/client/variablePricing'
            );

            [fetchClients, fetchVendors, fetchPrices, fetchPerStitchClients] =
                await Promise.all([
                    fetchClients,
                    fetchVendors,
                    fetchPrices,
                    fetchPerStitchClients,
                ]);

            $clientsStore = await fetchClients.json();
            $vendorsStore = await fetchVendors.json();
            $pricesStore = await fetchPrices.json();
            $perStitchClientsStore = await fetchPerStitchClients.json();
        }
        fetchRevisionData();
        fetchRfcMsgId();
    };

    export let selectedClient;

    export let selectedVendor;

    const handleKeydown = (e) => {
        if (e.key == 'Escape') {
            cancel();
        } else if (e.key == 'Enter' && e.ctrlKey) {
            isClientSelectDirty = true;
            isPriceDirty = true;
            isOrderNameDirty = true;
            isVendorSelectDirty = true;
            submit();
        } else if (e.key.toLowerCase() == 's' && e.altKey) {
            if (priceType == priceTypeEnum.flatrate) priceType = priceTypeEnum.ppts;
            else priceType = priceTypeEnum.flatrate;

            isPriceTypeSetExplicitly = true;
        }
    };

    onMount(() => {
        isMounted = true;
        fetchData();
    });

    onDestroy(() => {
        isMounted = false;
    });
</script>

<svelte:window on:keydown="{handleKeydown}"/>

{#await fetchClients && fetchPrices && fetchVendors}
    <Spinner/>
{/await}

<form class="container mx-auto my-48 w-full max-w-lg">
    <div>
        <h2 class="text-2xl dark:text-white my-6 font-semibold leading-tight">
            {title}
        </h2>
    </div>
    <div class="flex flex-wrap -mx-3 mb-6">
        <div class="w-full md:w-2/3 px-3 mb-6 md:mb-0">
            <Textbox
                    bind:isTextboxDirty="{isOrderNameDirty}"
                    bind:text="{orderName}"
                    isAutoFocus="{true}"
                    placeholder="Order Name"
                    showError="{isOrderNameEmpty}"/>
        </div>
        {#if title === 'Edit Order'}
            <div class="w-full md:w-1/3 px-3">
                <input
                        class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black"
                        bind:value="{selectedDate}"/>
            </div>
        {/if}
    </div>
    <div class="flex flex-wrap -mx-3 mb-6">
        <div class="w-full md:w-2/3 px-3 mb-6 md:mb-0">
            <Select
                    bind:selectedItemId="{selectedClient}"
                    discouragedItemHint="Deprec"
                    items="{clientsData}"
                    on:focus="{() => (isClientSelectDirty = true)}"
                    placeholder="Select Client"/>
            {#if isClientSelectDirty && isClientEmpty}
                <p class="text-red-500 text-xs italic">Please fill out this field.</p>
            {/if}
        </div>
        <div class="w-full md:w-1/3 px-3">
            <label data-type="{priceType}">
                <Textbox
                        additionalClasses="pl-8"
                        bind:isTextboxDirty="{isPriceDirty}"
                        bind:text="{price}"
                        placeholder="${suggestedPrice}"
                        showError="{isPriceEmpty && isNaN(suggestedPrice)}"
                        type="{getTextboxSupportedTypes().number}"/>
            </label>
        </div>
    </div>
    <div class="flex flex-wrap -mx-3 mb-6">
        <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            <Select
                    bind:customIconToggle="{sendMailToVendor}"
                    bind:selectedItemId="{selectedVendor}"
                    customIconClickHandler="{vendorSelectCustomIconClickHandler}"
                    customIconSvgEmbed="{mailSendSvgEmbed}"
                    items="{vendorsData}"
                    on:focus="{() => (isVendorSelectDirty = true)}"
                    placeholder="Select Vendor"/>
            {#if isVendorSelectDirty && isVendorEmpty}
                <p class="text-red-500 text-xs italic">Please fill out this field.</p>
            {/if}
        </div>
        <div class="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            <div class="flex flex-wrap my-1 mb-2">
                <div class="w-1/2">
                    <Switch bind:checked="{rush}" id="rushSwitch" text="Rush"/>
                </div>
                {#if rush}
                    <div class="w-1/2">
                        <Switch
                                bind:checked="{superRush}"
                                id="superRushSwitch"
                                text="Super"/>
                    </div>
                {/if}
            </div>
        </div>
    </div>
    {#if title === 'Edit Order' && isPatch}
        <div class="flex flex-wrap -mx-3 mb-2">
            <div class="w-full px-3 mb-6 md:mb-0">
                <input
                        bind:value="{pctAmountPaid}"
                        class="appearance-none block w-full text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black"
                        type="number"
                        placeholder="0% paid"
                        on:focus="{() => (isPctAmountPaidDirty = true)}"/>
                {#if isPctAmountPaidDirty && !isPctValid}
                    <p class="text-red-500 text-xs italic">
                        Please enter a percentage greater than 0 and less than 100
                    </p>
                {/if}
            </div>
        </div>
    {/if}
    <div
            class="px-5 py-5 border-t dark:border-truegray-700 flex flex-col xs:flex-row items-center
  xs:justify-between">
        {#if rfcMsgId}
            <div class="text-center -mt-3" in:fade>
                <a
                        target="_blank" href={rfcMsgId}
                        class="text-blue-600 underline dark:text-blue-400 hover:no-underline"
                >Open design in Gmail</a>
            </div>
        {/if}
        <div class="mt-3 px-2 xs:mt-0 items-center">
            <button
                    class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 rounded-l shadow dark:shadow-blue"
                    class:cursor-not-allowed="{disableActionButton}"
                    disabled="{disableActionButton}"
                    on:click="{() => {
          submit();
          forceAllDirty = true;
        }}"
                    type="button">
                {title.split(' ')[0]}
            </button>
            <button
                    class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 shadow dark:shadow-blue"
                    on:click="{cancel}"
                    type="button">
                Cancel
            </button>
            {#if title == 'Edit Order' && isDesignFromServer && orderStatus.includes('pending') && getTimeDifferenceFromNow(new Date(Date.parse(selectedDate)))['ms'] > 1800000}
                <button
                        class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold
          py-2 px-4 rounded-r shadow dark:shadow-blue"
                        on:click="{forceSuggest}"
                        type="button">
                    Force Suggest
                </button>
            {/if}
        </div>
    </div>

    {#if revisionData && title == 'Edit Order'}
        <div class="flex mb-6" in:fly>
            <div class="w-full">
                <Timeline revisionData="{revisionData}" orderId="{orderId}"/>
            </div>
        </div>
    {/if}
</form>

<style>
    button:disabled,
    button[disabled] {
        background-color: #cccccc;
        color: #666666;
    }

    label,
    input {
        position: relative;
        display: block;
        box-sizing: border-box;
    }

    label::after {
        content: attr(data-type);
        position: absolute;
        top: 10px;
        left: 8px;
        display: block;
        @apply text-truegray-600;
    }
</style>
