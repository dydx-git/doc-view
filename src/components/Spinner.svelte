<script>
  import {
    BarLoader,
     Circle2,Rainbow, SpinLine,
     } from 'svelte-loading-spinners';

  let colors = ['#FA5D06','#865BD9', '#66D06A', '#09589F','#1E4B53','#52CEF2'];
  let i = 0;
  let color = colors[0];

  window.setInterval(function () { 
    i = i % colors.length;
    color = colors[i];
    i++;
  }, 1100);
</script>

<div class="flex flex-wrap absolute right-0">
  <div class="px-4 m-6">
    <BarLoader color="{color}" size="{63}" />
  </div>
</div>
