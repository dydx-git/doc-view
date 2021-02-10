import { writable } from "../helpers/localStorageStore.js";

export let encryptedBits = writable("encryptedBits", 0);
export let passwordBits = writable("passwordBits", 0);
export let appTheme = writable("appTheme", 'light');