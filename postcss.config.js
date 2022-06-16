const purgecss = require("@fullhuman/postcss-purgecss")({
    content: ["./src/**/*.html", "./src/**/*.svelte"],

    whitelistPatterns: [/svelte-/, /^bg-/, /^text-/, /^border-/, /^via-/, /^from-/, /^to-/],

    defaultExtractor: (content) => content.match(/[A-Za-z0-9-_:/]+/g) || [],
});

const production = !process.env.ROLLUP_WATCH;

module.exports = {
    plugins: [require("tailwindcss")],
    purge: {
        content: ["./src/**/*.html", "./src/**/*.svelte"],
        options: {
            // Whitelisting some classes to avoid purge
            safelist: [/svelte-/, /^bg-/, /^text-/, /^border-/, /^via-/, /^from-/, /^to-/]
        }
    }
};