<script>
  import { Accordion } from 'svelte-accessible-accordion';
</script>

<Accordion>
  <slot />
</Accordion>

<style lang="postcss">
  [data-accordion] {
    @apply block w-11/12 my-4 mx-auto;
  }

  :global([data-accordion-item] button) {
    @apply cursor-pointer bg-truegray-600 px-5 py-3 text-center inline-block hover:opacity-75 shadow-md hover:shadow-lg rounded my-1 text-truegray-200;
  }

  :global([data-accordion-item]) {
    @apply flex content-center flex-col;
  }

  :global([data-accordion-item] [role='region']) {
    padding: 1rem;
    @apply text-truegray-200;
  }
</style>
