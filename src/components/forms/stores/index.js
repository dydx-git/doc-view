import { writable } from "../../../helpers/localStorageStore.js";

export let usernameStore = writable("usernameStore", 0);
export let avatarStore = writable("avatarStore", 0);