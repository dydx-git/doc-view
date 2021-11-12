<script>
  import { Link } from "svelte-routing";

  export let to = "";
  export let externalClasses = "";

  function getProps({ location, href, isPartiallyCurrent, isCurrent }) {
    const isActive = href === "/" ? isCurrent : isPartiallyCurrent || isCurrent;

    if (externalClasses) {
      return {
        class: externalClasses,
      };
    }
    // The object returned here is spread on the anchor element's attributes
    if (isActive) {
      return {
        class:
          "ml-4 px-3 py-2 rounded-md text-base font-medium leading-5 text-gray-900 dark:text-truegray-900 bg-gray-300 dark:bg-truegray-100 focus:outline-orange focus:bg-gray-400 transition duration-150 ease-in-out",
      };
    }
    return {
      class:
        "ml-4 px-3 py-2 rounded-md text-base font-medium leading-5 text-gray-900 dark:text-truegray-300 hover:bg-gray-200 dark:hover:bg-truegray-700 focus:outline-none focus:bg-gray-400 transition duration-150 ease-in-out",
    };
  }
</script>

<Link to="{to}" getProps="{getProps}">
  <slot />
</Link>
