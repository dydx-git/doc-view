import { writable } from "../../helpers/localStorageStore.js";

export let avgWeeklyJobsStore = writable("avgWeeklyJobsStore", 0);
export let avgJobPriceStore = writable("avgJobPriceStore", 0);