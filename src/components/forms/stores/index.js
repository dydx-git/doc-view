import { writable } from "../../../helpers/localStorageStore.js";

export let usernameStore = writable("usernameStore", 0);
export let avatarStore = writable("avatarStore", 0);
export let accentColorStore = writable("accentColorStore", "");
export let isUserAdminStore = writable("isUserAdminStore", false);
export let secondaryColorStore = writable("secondaryColorStore", "");
export let lastLoginStatusCheckStore = writable("lastLoginStatusCheckStore", 0);
export let loginStatusStore = writable("loginStatus", false);