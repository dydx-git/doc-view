<script>
  import { linear } from "svelte/easing";
  import { fly } from "svelte/transition";
</script>

<div transition:fly="{{ opacity: 1, easing: linear, duration: 10000 }}">
  <slot />
</div>
