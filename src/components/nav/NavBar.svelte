<script>
  import { onMount, onDestroy } from "svelte";
  import NavLink from "./NavLink.svelte";
  import { slide } from "svelte/transition";
  import { getData } from "../../services/fetchData";
  import ClickOutside from "svelte-click-outside";
  import { usernameStore, avatarStore } from "../forms/stores/index";
  import { appTheme } from "../../stores/index";

  // 0 means false
  let isprofileDropdown = 0;
  let ismobileMenuOpen = 0;

  let toggleDisplay = { 0: "hidden", 1: "block" };

  let isMounted = false;
  let currentUser = {};
  let username;
  let avatar;
  let fetchCurrentUser;

  if ($appTheme == "light") {
    document.documentElement.classList.remove("dark");
  } else {
    document.documentElement.classList.add("dark");
  }

  const fetchData = async () => {
    if (!isMounted) {
      return false;
    }
    fetchCurrentUser = getData("https://test.dev/user/read");
    [fetchCurrentUser] = await Promise.all([fetchCurrentUser]);
    currentUser = await fetchCurrentUser.json();
    username = currentUser.username;
    avatar = currentUser.avatar;
    usernameStore.set(username);
    console.log(username + " was saved in localStorage");
    avatarStore.set(avatar);
  };

  onMount(() => {
    isMounted = true;
    if (!$usernameStore || !$avatarStore) {
      fetchData();
    } else {
      username = $usernameStore;
      avatar = $avatarStore;
    }
  });

  onDestroy(() => {
    isMounted = false;
  });
</script>

<!-- <svelte:head>
  <link
    href="https://fonts.googleapis.com/css?family=Gelasio"
    rel="stylesheet" />
</svelte:head> -->

<nav class="bg-gray-100 dark:bg-truegray-800 shadow dark:shadow-blue">
  <div class="mx-auto px-2 sm:px-6 lg:px-8">
    <div class="relative flex items-center justify-between h-16">
      <div class="absolute inset-y-0 left-0 flex items-center sm:hidden">
        <!-- Mobile menu button-->
        <button
          class="inline-flex items-center justify-center p-2 rounded-md
          text-gray-400 dark:text-truegray-400 hover:text-white hover:bg-gray-700 focus:outline-none
          focus:bg-gray-700 focus:text-white transition duration-150 ease-in-out"
          aria-label="Main menu"
          aria-expanded="false"
          on:click="{() => (ismobileMenuOpen = ismobileMenuOpen ? 0 : 1)}">
          <!-- Icon when menu is closed. -->
          <svg
            class="{toggleDisplay[+!ismobileMenuOpen]} h-6 w-6"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
          <!-- Icon when menu is open. -->
          <svg
            class="{toggleDisplay[ismobileMenuOpen]} h-6 w-6"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      <div
        class="flex-1 flex items-center justify-center sm:items-stretch
        sm:justify-start">
        <div class="flex-shrink-0">
          <a href="/">
            <img
              class="block lg:hidden h-12 w-auto"
              src="/img/doc-logo-{$appTheme}.png"
              alt="DOC logo" />
            <img
              class="hidden lg:block h-12 w-auto"
              src="/img/doc-logo-{$appTheme}.png"
              alt="DOC logo" />
          </a>
        </div>
        <div class="hidden sm:block sm:ml-6">
          <div class="flex">
            <NavLink to="orders">Orders</NavLink>

            <NavLink to="clients">Clients</NavLink>

            <!-- <NavLink to="inbox">Inbox</NavLink> -->
            {#if username == "admin"}
              <NavLink to="stats">Revenue + Stats</NavLink>
            {:else}
              <NavLink to="leads">Leads</NavLink>
            {/if}
            <div
              class="dropdown inline-block relative py-3"
              style="margin-top: -2px">
              <NavLink
                to="collections/gen"
                externalClasses="ml-4 px-3 py-2 rounded-md text-base font-medium leading-5 text-gray-900 dark:text-truegray-300 hover:bg-gray-200 dark:hover:bg-truegray-700 focus:outline-none focus:bg-gray-400 transition duration-150 ease-in-out dark:shadow-blue-md">
                Collections</NavLink>
              <ul
                class="dropdown-menu px-3 pt-4 absolute hidden text-gray-900 dark:text-truegray-50
                rounded">
                <li class="py-2 pr-3 bg-gray-100 dark:bg-truegray-800">
                  <NavLink to="collections/bww">Buffalo</NavLink>
                </li>
                <li class="py-2 bg-gray-100 dark:bg-truegray-800">
                  <NavLink to="collections/itec">iTec</NavLink>
                </li>
                <li class="py-2 bg-gray-100 dark:bg-truegray-800">
                  <NavLink to="collections/thread">Thread</NavLink>
                </li>
                <li class="py-2 bg-gray-100 dark:bg-truegray-800">
                  <NavLink to="collections/pending">Pending</NavLink>
                </li>
                <li class="py-2 bg-gray-100 dark:bg-truegray-800">
                  <NavLink to="collections/all">Total</NavLink>
                </li>
              </ul>
            </div>
            <div
              class="dropdown inline-block relative py-3"
              style="margin-top: -2px">
              <span
                class="ml-4 px-3 py-2 rounded-md text-base font-medium leading-5 text-gray-900 dark:text-truegray-300 hover:bg-gray-200 dark:hover:bg-truegray-700 focus:outline-none focus:bg-gray-400 transition duration-150 ease-in-out dark:shadow-blue-md">
                Verifications
              </span>
              <ul
                class="dropdown-menu px-3 pt-4 absolute hidden text-gray-900 dark:text-truegray-50
              rounded">
                <li class="py-2 pr-3 bg-gray-100 dark:bg-truegray-800">
                  <NavLink to="vv">Vendor</NavLink>
                </li>
                <li class="dropdown py-3 bg-gray-100 dark:bg-truegray-800">
                  <span
                    class="ml-4 px-3 py-2 rounded-md text-base font-medium leading-5 text-gray-900 dark:text-truegray-300 hover:bg-gray-200 dark:hover:bg-truegray-700 focus:outline-none focus:bg-gray-400 transition duration-150 ease-in-out dark:shadow-blue-md">
                    Designs
                  </span>
                  <ul
                    class="dropdown-menu absolute hidden text-gray-700 pl-3 ml-24 -mt-6">
                    <li class="py-2 pr-3 bg-gray-100 dark:bg-truegray-800">
                      <NavLink to="dv/bww">Buffalo</NavLink>
                    </li>
                    <li class="py-2 pr-3 bg-gray-100 dark:bg-truegray-800">
                      <NavLink to="dv/itec">iTec</NavLink>
                    </li>
                    <li class="py-2 pr-3 bg-gray-100 dark:bg-truegray-800">
                      <NavLink to="dv/thread">Thread</NavLink>
                    </li>
                  </ul>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div
        class="absolute inset-y-0 right-0 flex items-center pr-2 sm:static
        sm:inset-auto sm:ml-6 sm:pr-0">
        <ClickOutside on:clickoutside="{() => (isprofileDropdown = 0)}">
          <!-- Profile dropdown -->
          <div class="ml-3 relative">
            <div>
              <button
                class="flex text-sm border-2 border-black rounded-full
                focus:outline-none focus:border-red-500 transition duration-150
                ease-in-out"
                id="user-menu"
                aria-label="User menu"
                aria-haspopup="true"
                on:click="{() =>
                  (isprofileDropdown = isprofileDropdown ? 0 : 1)}">
                <img
                  class="h-8 w-8 rounded-full"
                  src="/img/avatars/{avatar}.png"
                  alt="" />
              </button>
            </div>
            <!--
            Profile dropdown panel, show/hide based on dropdown state.

            Entering: "transition ease-out duration-100"
              From: "transform opacity-0 scale-95"
              To: "transform opacity-100 scale-100"
            Leaving: "transition ease-in duration-75"
              From: "transform opacity-100 scale-100"
              To: "transform opacity-0 scale-95"
          -->
            <div
              class="origin-top-right absolute right-0 mt-2 w-48 rounded-md
              shadow-lg dark:shadow-blue-lg {toggleDisplay[isprofileDropdown]}">
              <div
                class="py-1 rounded-md bg-white dark:bg-truegray-900 ring-1 ring-black ring-opacity-5"
                role="menu"
                aria-orientation="vertical"
                aria-labelledby="user-menu">
                <a
                  href="#"
                  class="block px-4 py-2 text-sm leading-5 text-gray-700 dark:text-truegray-200
                  hover:bg-gray-100 dark:bg-truegray-800 focus:outline-none focus:bg-gray-100 dark:bg-truegray-800
                  transition duration-150 ease-in-out">
                  Your Profile
                </a>
                <a
                  href="#"
                  on:click="{() => {
                    appTheme.set($appTheme == 'light' ? 'dark' : 'light');
                    location.reload();
                    return false;
                  }}"
                  class="block px-4 py-2 text-sm leading-5 text-gray-700 dark:text-truegray-200
                  hover:bg-gray-100 dark:bg-truegray-800 focus:outline-none focus:bg-gray-100 dark:bg-truegray-800
                  transition duration-150 ease-in-out">
                  Toggle Theme
                </a>
                <a
                  href="#"
                  on:click="{() => {
                    getData('https://test.dev/user/logout');
                    location.reload();
                    return false;
                  }}"
                  class="block px-4 py-2 text-sm leading-5 text-gray-700 dark:text-truegray-200
                  hover:bg-gray-100 dark:bg-truegray-800 focus:outline-none focus:bg-gray-100 dark:bg-truegray-800
                  transition duration-150 ease-in-out">
                  Sign out
                </a>
              </div>
            </div>
          </div>
        </ClickOutside>
      </div>
    </div>
  </div>

  {#if ismobileMenuOpen}
    <div
      class="px-2 pt-2 pb-3 sm:hidden"
      transition:slide="{{ duration: 100 }}">
      <p class="block px-3 py-2 rounded-md text-sm">
        <NavLink to="orders">Orders</NavLink>
      </p>
      <p class="mt-3 block px-3 py-2 rounded-md text-sm">
        <NavLink to="clients">Clients</NavLink>
      </p>
      <p class="mt-3 block px-3 py-2 rounded-md text-sm">
        <NavLink to="leads">Leads</NavLink>
      </p>
      <p class="mt-3 block px-3 py-2 rounded-md text-sm">
        <NavLink to="stats">Revenue + Stats</NavLink>
      </p>
    </div>
  {/if}
</nav>

<style>
  .dropdown:hover .dropdown-menu {
    display: block;
    z-index: 100;
  }
</style>
