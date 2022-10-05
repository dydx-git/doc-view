<script>
  import EmailScheduleSendForm from '../components/forms/EmailScheduleSendForm.svelte';
  let showClientName;
</script>

<div class="container">
  <div class="py-8"></div>

  <div class="flex ...">
    <div class="flex-auto w-64 ...">
      <div
        class="bg-white h-64 overflow-auto
          fixed-size-card dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
        <div
          class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase">
          <h5 class="uppercase text-gray-600">Untracked Clients</h5>
        </div>
        <div class="px-1">
          <ul
            class="text-left list-none text-lg dark:text-white py-2 font-semibold px-2">
            <li class="flex flex-wrap text-base font-normal">
              <p class="text-left w-3/4">
                <label class="cursor-pointer" class:text-red-600="{false}">
                  <input type="checkbox" class="checkboxComponent" />
                  Client A
                </label>
              </p>
              <p class="text-center w-1/4 text-base cursor-pointer">✏</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <div class="flex-auto w-full ...">
      <EmailScheduleSendForm showClientName="{true}" />
      <div
        class="appearance-none block w-70 text-gray-700 dark:text-truegray-300 border border-black-900 shadow dark:shadow-blue rounded m-7 h-80 leading-tight focus:outline-none focus:bg-white dark:focus:bg-truegray-800 dark:bg-truegray-900 focus:shadow-lg border-none dark:focus:text-white focus:text-black">
        <div>
          <div class="flex-wrap w-11/12">
            <EmailScheduleSendForm
            showClientName="{false}"
            isDisabled="{true}" />
          </div>
          🗑️
        </div>

        <div>
          <div class="w-11/12 flex-wrap" >
            <EmailScheduleSendForm
              showClientName="{false}"
              isDisabled="{true}" />
              <div>
                🗑️
              </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
