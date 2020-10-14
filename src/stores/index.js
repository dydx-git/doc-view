import { writable } from "../helpers/localStorageStore.js";

export let passwordBitsStore = writable("passwordBitsStore", 0);
export let encryptedStore = writable("encryptedStore", 0);