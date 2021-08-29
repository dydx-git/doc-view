<script>
  export let showOverlay = false;
  $: displayMode = showOverlay ? "block" : "none";
  $: console.log(displayMode);
</script>

<div id="overlay" class="hidden" style="--display-mode: {displayMode}">
  <slot />
</div>

<style>
  #overlay {
    position: fixed;
    display: none;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(168, 0, 0, 0.3);
    z-index: 50;
    overflow: scroll;
    display: var(--display-mode);
  }
</style>
