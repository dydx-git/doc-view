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
    
    const signInTypeEnum = {"master": 1, "client": 0};
    Object.freeze(signInTypeEnum);
    let signInType = signInTypeEnum.client;

    let signInAttempts = 1;

    let isFormInvalid = false;
    let isUsernameEmpty;

    let username = $usernameStore,
    password = "";

    $: title = signInType === signInTypeEnum.client ? "Login" : "Master Sign In";

    let currentURL = new URL(window.location.href);
    let showResetForm = currentURL.pathname === "/resetPassword";

    const login = async () => {
        if (isFormInvalid) return false;

        const isDataSubmitted = await submitData("https://doc-api.test/user/login", {
            username: username,
            password: password,
        });

        signInAttempts += 1;
        console.log(signInAttempts);

        if (!isUsernameEmpty 
            && typeof username === "string" 
            && signInType !== signInTypeEnum.master)
            usernameStore.set(username);

        if (signInType === signInTypeEnum.master
            && $encryptedBits === 0 && $passwordBits === 0 
            && isDataSubmitted === 1)
            encryptCredentials();
        
        if (isDataSubmitted === 1 || isDataSubmitted === -1) evaluateLogin();
    }

    const evaluateLogin = async () => {
        const currentStatus = await loginStatus();

        while (currentStatus === -1) {
          login();
          if (signInAttempts > 3) {
            isLoggedIn = false;
            return;
          }
        }
        if (currentStatus === -1) {
          if (signInAttempts > 3 || !$encryptedBits) {
            isLoggedIn = false;
            signInType = signInTypeEnum.master;
            return;
          }
        }

        signInAttempts += 1;
        console.log(signInAttempts);
        evaluateLogin();
        // if (currentStatus !== true) {
        //   showLoginForm();
        //   return;
        // }

        // if (currentStatus === -1) {
        //     if (signInAttempts > 3 || !$encryptedBits) {
        //         isLoggedIn = false;
        //         console.log('isLoggedIn should be false now: ' + isLoggedIn);
        //         // signInType = signInTypeEnum.master;
        //     } else {
        //         const credentials = await decryptCredentials();
        //         [username, password] = [credentials[0], credentials[1]];
        //         signInAttempts += 1;
        //         isLoggedIn = false;
        //         console.log('isLoggedIn should be false now: ' + isLoggedIn);
        //         login();
        //     }
        // } else if(currentStatus !== true) {
        //      showLoginForm();
        // } else {
        //     isLoggedIn = true;
        // }
    }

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

    const loginStatus = async () => {
        return await getData("https://doc-api.test/user/status");
    };

    const showLoginForm = () => {
      title = "Login";
      isLoggedIn = false;
      username = $usernameStore;
      password = "";
    }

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
<h2>{signInAttempts}</h2>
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