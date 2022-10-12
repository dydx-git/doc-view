import { appTheme } from "../../../stores/index";
import {get } from "svelte/store";


export default [
    // Array of objects
    {
        label: "timeInterval", // Column name
        field: "timeInterval", // Field name from row
        numeric: false, // Affects sorting
        html: false, // Escapes output if false.
    },
    {
        label: "schedule",
        field: "schedule",
        numeric: false,
        html: false,
    },
    {
        label: "weekDay",
        field: "weekDay",
        numeric: false,
        html: false,
    },
    {
        label: "partsOfDay",
        field: "partsOfDay",
        numeric: false,
        html: false,
    },
    {
        label: "emailTemplate",
        field: "emailTemplate",
        numeric: false,
        html: false,
    },
    
    
];