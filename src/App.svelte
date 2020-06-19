<script>
  import { Router, Route } from "svelte-routing";
  import Tailwindcss from "./components/Tailwindcss.svelte";
  import NavBar from "./components/nav/NavBar.svelte";
  import Home from "./pages/Home.svelte";
  import Clients from "./pages/Clients.svelte";
  import Collections from "./pages/Collections.svelte";
  import Orders from "./pages/Orders.svelte";
  import AllOrders from "./pages/AllOrders.svelte";
  import Leads from "./pages/Leads.svelte";

  // Used for SSR. A falsy value is ignored by the Router.
  export let url = "";

  if (window !== undefined) {
    console.log(document.currentScript);
  }
</script>

<Router {url}>
  <NavBar />

  <div>
    <Route path="clients" component={Clients} />
    <Route path="collections/*" component={Collections} />
    <Route path="orders" component={Orders} />
    <Route path="/" component={Home} />
    <Route path="/all-orders" component={AllOrders} />
    <Route path="leads" component={Leads} />
  </div>

</Router>
