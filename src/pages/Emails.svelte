<script>
  import EmailScheduleSendForm from '../components/forms/EmailScheduleSendForm.svelte';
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
          <li
            class="text-left list-none text-lg dark:text-white py-2 font-semibold">
            <ul>
              <li class="flex flex-wrap text-base font-normal">
                <p class="text-left w-3/4">
                  <label class="cursor-pointer" class:text-red-600="{false}">
                    <input type="checkbox" class="checkboxComponent" />
                    Client A
                  </label>
                </p>
                <p class="text-center w-1/4 text-base cursor-pointer">
                  ✏
                </p>
              </li>
            </ul>
          </li>
        </div>
      </div>
    </div>
    <div class="flex-auto w-full ...">
      <EmailScheduleSendForm />
    </div>
  </div>
</div>
