import { writable } from "../helpers/localStorageStore.js";

export let masterUsername = writable("masterUsername", 0);
export let masterPassword = writable("masterPassword", 0);