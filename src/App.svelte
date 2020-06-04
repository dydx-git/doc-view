<script>
  import { Router, Route } from "svelte-routing";
  import Tailwindcss from "./components/Tailwindcss.svelte";
  import NavBar from "./components/navigation/NavBar.svelte";
  import Home from "./routes/Home.svelte";
  import About from "./routes/About.svelte";
  import Blog from "./routes/Blog.svelte";
  import Orders from "./routes/Orders.svelte";

  // Used for SSR. A falsy value is ignored by the Router.
  export let url = "";
</script>

<Router {url}>
  <NavBar />

  <div>
    <Route path="about" component="{About}" />
    <Route path="blog/*" component="{Blog}" />
    <Route path="orders" component="{Orders}" />
    <Route path="/" component="{Home}" />
  </div>

</Router>
