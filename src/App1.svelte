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
  import { encryptedBits, passwordBits } from "./stores/index";
  import { AES } from "./helpers/aes";

  let isLoggedIn = true;
  let title = "Login";

  let masterSignInAttempt = 1;

  let username = $usernameStore,
    password = "";

  let isUsernameEmpty;
  let isFormInvalid = false;

  let isDataSubmitted;

  let currentURL = new URL(window.location.href);
  let showResetForm = currentURL.pathname === "/resetPassword";

  const showLoginForm = () => {
    title = "Login";
    isLoggedIn = false;
    username = $usernameStore;
    password = "";
  }

  const loginStatus = async () => {
    return await getData("https://doc-api.test/user/status");
  };

  $: console.log(isLoggedIn);

  const evaluateLogin = async() => {
    const currentStatus = await loginStatus();
    if (currentStatus === -1) {
      if(!$encryptedBits || masterSignInAttempt > 3) {
        title = "Master Sign In";
        isLoggedIn = false;
        console.log('please enter master sign in');
      } else {
        const credentials = await decryptCredentials();
        [username, password] = [credentials[0], credentials[1]];
        masterSignInAttempt += 1;
        login();
      }
    } else if(currentStatus !== true) {
      showLoginForm();
    } else {
      isLoggedIn = true;
    }
  };

  const login = async () => {
    if (isFormInvalid) return;
    
    if (!isUsernameEmpty && typeof username === "string" && title !== "Master Sign In")
      usernameStore.set(username);

    isDataSubmitted = submitData("https://doc-api.test/user/login", {
        username: username,
        password: password,
    });

    if (title === "Master Sign In") {
      if ($encryptedBits === 0 && $passwordBits === 0 && await isDataSubmitted === 1) {
        encryptCredentials();
      }
    }
    
    if (await isDataSubmitted) {
      evaluateLogin();
    }
  }

  $: console.log("data: " + isDataSubmitted);

  const encryptCredentials = async () => {
    if (isFormInvalid) return;

    const randompassCode = crypto.getRandomValues(new Uint8Array(32));
    const encrypted = await AES().encrypt(
      `${username}:${password}`,
      null,
      randompassCode
    );
    encryptedBits.set(encrypted);
    passwordBits.set([randompassCode]);
  };

  const decryptCredentials = async () => {
    const encrypted = $encryptedBits;
    const randompassCode = $passwordBits;

    try {
      const decrypted = await AES().decrypt(
        encrypted,
        null,
        Object.values(randompassCode[0])
      );
      const credentials = decrypted.split(":");
      return credentials;
    } catch (error) {
      console.log(error);
    }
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

  evaluateLogin();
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
