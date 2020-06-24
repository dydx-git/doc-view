<script>
  import { linear } from "svelte/easing";
  import { fly } from "svelte/transition";
</script>

<div
  in:fly="{{ y: 400, easing: linear, duration: 200 }}"
  out:fly="{{ y: -1000 }}">
  <slot />
</div>
