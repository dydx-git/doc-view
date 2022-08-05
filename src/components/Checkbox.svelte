<script>
  export let group = [];
  export let value = undefined;
</script>

<label>
  <input type="checkbox" value="{value}" class="h-4 w-4 rounded-sm opacity-0" />
  <slot />
</label>
