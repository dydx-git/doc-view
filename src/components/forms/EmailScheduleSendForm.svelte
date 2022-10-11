<script>
  import { onMount } from 'svelte';
  import { getTextboxSupportedTypes } from '../../helpers/functions';
  import { getData } from '../../services/fetchData';
  import { appTheme } from '../../stores/index';
  import Select from '../select/Select.svelte';
  import Textbox from './components/Textbox.svelte';

  export let submit = () => console.log('submit was clicked');

  export let showClientName;
  export let isDisabled;

  const schedules = [
    { label: 'days', value: 'd' },
    { label: 'weeks', value: 'w' },
    { label: 'months', value: 'm' },
  ];

  const weekDays = [
    { label: 'Monday', value: 1 },
    { label: 'Tuesday', value: 2 },
    { label: 'Wednesday', value: 3 },
    { label: 'Thursday', value: 4 },
    { label: 'Friday', value: 5 },
  ];

  const partsOfDay = [
    { label: 'Morning', value: 'm' },
    { label: 'Afternoon', value: 'a' },
    { label: 'Evening', value: 'e' },
  ];

  let emailTemplates = [];

  export let timeInterval;
  export let repeatSchedule;
  export let partOfDay;
  export let repeatOnDay;
  export let selectedEmailTemplate;

  const fetchData = async () => {
    const response = await getData('https://test.dev/email/read');
    if (!response.ok) return;
    const data = await response.json();

    data.map((x) =>
      emailTemplates.push({
        label: x.title,
        value: x.id,
      })
    );
  };

  onMount(() => {
    fetchData();
  });
</script>

{#if showClientName}
  <p class="text-2xl dark:text-white font-semibold leading-tight px-10 pt-0">
    Client A
  </p>
{/if}
<div class="flex px-8">
  <div
    class="text-center p-2 pt-4  text-lg text-truegray-900 dark:text-truegray-50">
    Every
  </div>
  <div class="flex-auto w-1 p-2 ">
    <Textbox
      placeholder="𝑥"
      bind:text="{timeInterval}"
      type="{getTextboxSupportedTypes().number}"
      isDisabled="{isDisabled}" />
  </div>
  <div class="flex-auto w-1/12 p-2 ">
    <Select
      items="{schedules}"
      isDisabled="{isDisabled}"
      bind:selectedItemId="{repeatSchedule}"
      placeholder="Frequency" />
  </div>
  <div
    class="py-2 pt-4 text-center text-lg text-truegray-900 dark:text-truegray-50">
    on
  </div>
  <div class="flex-auto w-1/12 p-2 ">
    <Select
      items="{weekDays}"
      bind:selectedItemId="{repeatOnDay}"
      isDisabled="{isDisabled}"
      placeholder="Day of the week" />
  </div>
  <div class="flex-auto w-1/12 p-2 ">
    <Select
      items="{partsOfDay}"
      bind:selectedItemId="{partOfDay}"
      isDisabled="{isDisabled}"
      placeholder="Part of day" />
  </div>
  <div
    class="py-2 pt-4 text-center text-lg text-truegray-900 dark:text-truegray-50">
    send
  </div>
  <div class="flex-auto w-2/12 p-2 ">
    <Select
      items="{emailTemplates}"
      bind:selectedItemId="{selectedEmailTemplate}"
      isDisabled="{isDisabled}"
      placeholder="Email Template" />
  </div>
  <button on:click="{submit}" class="border-none text-2xl pl-4 -mr-16">
    <img
      class="h-10 w-10 cursor-pointer"
      src="/img/icons/{$appTheme}/plus.svg"
      alt="" />
  </button>
</div>
