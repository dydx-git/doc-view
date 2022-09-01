<script>
  import { getTextboxSupportedTypes } from '../../helpers/functions';

  import Select from '../select/Select.svelte';
  import Textbox from './components/Textbox.svelte';

  const supportedSchedules = { days: 'days', weeks: 'weeks', months: 'months' };
  Object.freeze(supportedSchedules);
  const schedulesList = [];

  export let timeInterval = 1;
  export let repeatSchedule = supportedSchedules.days;
</script>

<p class="text-2xl dark:text-white font-semibold leading-tight px-10 pt-0">
  Client A
</p>
<div class="flex p-4 ...">
  <div class="flex-auto w-1/8 p-2 ...">
    <Textbox
      placeholder="Every x {repeatSchedule}"
      bind:text="{timeInterval}"
      type="{getTextboxSupportedTypes().number}" />
  </div>
  <div class="flex-auto w-1/3 p-2 ...">
    <Select items="{supportedSchedules}" selected />
  </div>
  <div class="flex-auto w-1/3 p-2 ...">
    <Textbox />
  </div>
</div>
<div
  class="appearance-none block w-70 text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded m-6 h-80 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black">
</div>
