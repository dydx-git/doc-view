<script>
  import { Router, Route } from "svelte-routing";
  import Tailwindcss from "./components/Tailwindcss.svelte";
  import NavBar from "./components/nav/NavBar.svelte";
  import Page from "./Page.svelte";
  import Home from "./pages/Home.svelte";
  import Clients from "./pages/Clients.svelte";
  import Collections from "./pages/Collections.svelte";
  import Orders from "./pages/Orders.svelte";
  import AllOrders from "./pages/AllOrders.svelte";
  import Leads from "./pages/Leads.svelte";
  import Form from "./components/forms/LoginForm.svelte";
  import { getData } from "./services/fetchData";

  let isLoggedIn = true;

  let loginStatus = async () =>
    (isLoggedIn = await getData("http://localhost/doc-api/user/status"));

  let login = () => {
    submitData("http://localhost/doc-api/user/login", {
      username: username,
      password: password,
    });
    loginStatus();
  };

  loginStatus();

  // Used for SSR. A falsy value is ignored by the Router.
  export let url = "";
</script>

<Tailwindcss />

{#if isLoggedIn}
  <Router {url}>
    <NavBar />

    <div>
      <Route path="clients">
        <Page>
          <Clients />
        </Page>
      </Route>
      <Route path="collections/*">
        <Page>
          <Collections />
        </Page>
      </Route>
      <Route path="/">
        <Page>
          <Home />
        </Page>
      </Route>
      <Route path="orders">
        <Page>
          <Orders />
        </Page>
      </Route>
      <Route path="all-orders">
        <Page>
          <AllOrders />
        </Page>
      </Route>
      <Route path="leads">
        <Page>
          <Leads />
        </Page>
      </Route>
    </div>

  </Router>
{:else}
  <Form {login} />
{/if}
