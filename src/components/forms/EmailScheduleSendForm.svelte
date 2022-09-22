<script>
  import { getTextboxSupportedTypes } from '../../helpers/functions';

  import Select from '../select/Select.svelte';
  import Textbox from './components/Textbox.svelte';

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

  export let timeInterval = 1;
  export let repeatSchedule;
  export let repeatOnDay;
</script>

<p class="text-2xl dark:text-white font-semibold leading-tight px-10 pt-0">
  Client A
</p>
<div class="flex p-4 ">
  <div
    class="w-1/12 text-center py-2 pt-4  text-lg text-truegray-900 dark:text-truegray-50">
    Every
  </div>
  <div class="flex-auto w-1/12 p-2 ">
    <Textbox
      placeholder="Every 𝑥"
      bind:text="{timeInterval}"
      type="{getTextboxSupportedTypes().number}" />
  </div>
  <div class="flex-auto w-2/12 p-2 ">
    <Select
      items="{schedules}"
      bind:selectedItemId="{repeatSchedule}"
      placeholder="Frequency" />
  </div>
  <div
    class="w-1/12 py-2 pt-4 text-center text-lg text-truegray-900 dark:text-truegray-50">
    on
  </div>
  <div class="flex-auto w-2/12 p-2 ">
    <Select
      items="{weekDays}"
      bind:selectedItemId="{repeatOnDay}"
      placeholder="Day of the week" />
  </div>
  <div class="flex-auto w-3/12 p-2 ">
    <Select
      items="{schedules}"
      bind:selectedItemId="{repeatSchedule}"
      placeholder="Email Template" />
  </div>
</div>
<div
  class="appearance-none block w-70 text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded m-6 h-80 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black">
</div>
