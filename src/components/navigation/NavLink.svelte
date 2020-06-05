<script>
  import { Link } from "svelte-routing";

  export let to = "";

  function getProps({ location, href, isPartiallyCurrent, isCurrent }) {
    const isActive = href === "/" ? isCurrent : isPartiallyCurrent || isCurrent;

    // The object returned here is spread on the anchor element's attributes
    if (isActive) {
      return {
        class:
          "ml-4 px-3 py-3 rounded-md text-base font-medium leading-5 text-gray-900 bg-gray-300 focus:outline-orange focus:text-white focus:bg-gray-400 transition duration-150 ease-in-out"
      };
    }
    return {
      class:
        "ml-4 px-3 py-3 rounded-md text-base font-medium leading-5 text-gray-900 hover:bg-gray-200 focus:outline-none focus:text-white focus:bg-gray-400 transition duration-150 ease-in-out"
    };
  }
</script>

<Link {to} {getProps}>
  <slot />
</Link>
