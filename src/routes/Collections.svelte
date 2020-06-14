<script>
  import { Router, Link, Route } from "svelte-routing";
  import bww from "./collections/bww.svelte";
  import itec from "./collections/itec.svelte";
  import thread from "./collections/thread.svelte";
</script>

<Router>
  <Link to="bww" />
  <Link to="itec" />
  <Link to="thread" />

  <Route path="bww" component="{bww}" />
  <Route path="itec" component="{itec}" />
  <Route path="thread" component="{thread}" />
</Router>
