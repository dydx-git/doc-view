<script>
  import { Router, Route } from "svelte-routing";
  import Tailwindcss from "./components/Tailwindcss.svelte";
  import NavBar from "./components/navigation/NavBar.svelte";
  import Home from "./routes/Home.svelte";
  import Clients from "./routes/Clients.svelte";
  import Collections from "./routes/Collections.svelte";
  import Orders from "./routes/Orders.svelte";
  import AllOrders from "./routes/AllOrders.svelte";
  import Leads from "./routes/Leads.svelte";

  // Used for SSR. A falsy value is ignored by the Router.
  export let url = "";
</script>

<Router {url}>
  <NavBar />

  <div>
    <Route path="clients" component="{Clients}" />
    <Route path="collections/*" component="{Collections}" />
    <Route path="orders" component="{Orders}" />
    <Route path="/" component="{Home}" />
    <Route path="/all-orders" component="{AllOrders}" />
    <Route path="leads" component="{Leads}" />
  </div>

</Router>
