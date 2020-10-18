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
  import Stats from "./pages/Stats.svelte";
  import Form from "./components/forms/LoginForm.svelte";
  import ResetForm from "./components/forms/ResetPasswordForm.svelte";
  import { getData } from "./services/fetchData";
  import { submitData } from "./services/postData";
  import { usernameStore } from "./components/forms/stores/index";
  import { masterUsername, masterPassword } from "./stores/index";
  import { writable } from "./helpers/localStorageStore";

  let isLoggedIn = true;
  let title = "Login";

  let username = $usernameStore,
    password = "";

  let isUsernameEmpty;
  let isFormInvalid;

  let currentURL = new URL(window.location.href);
  let showResetForm = currentURL.pathname === "/resetPassword";

  const loginStatus = async () =>
    (isLoggedIn = await getData("https://doc-api.test/user/status"));

  $: if (isLoggedIn === -1) {
    isLoggedIn = false;
    title = "Master Sign In";
  } else if (!isLoggedIn) {
    isLoggedIn = false;
    title = "Login";
  } else {
    isLoggedIn = false;
  }

  $: console.log(isLoggedIn);
  $: console.log(title);

  const login = () => {
    if (isFormInvalid) return;

    usernameStore.set(username);
    submitData("https://doc-api.test/user/login", {
      username: username,
      password: password,
    });
  };

  const forgotPassword = () => {
    if (isUsernameEmpty) return;
    usernameStore.set(username);
    submitData("https://doc-api.test/user/forgotPassword", {
      username: username,
      password: password,
    });
  };

  // Used for SSR. A falsy value is ignored by the Router.
  export let url = "";

  loginStatus();
</script>

<Tailwindcss />

{#if isLoggedIn}
  <Router url="{url}">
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
      <Route path="stats">
        <Page>
          <Stats />
        </Page>
      </Route>
    </div>
  </Router>
{:else if showResetForm}
  <ResetForm username="{username}" cancel="{() => (showResetForm = false)}" />
{:else}
  <Form
    title="{title}"
    login="{login}"
    forgotPassword="{forgotPassword}"
    bind:username
    bind:password
    isFormInvalid="{isFormInvalid}"
    isUsernameEmpty="{isUsernameEmpty}" />
{/if}
