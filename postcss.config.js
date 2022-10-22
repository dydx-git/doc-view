module.exports = {
    plugins: {
        tailwindcss: {},
        autoprefixer: {},
      },
    purge: {
        content: ["./src/**/*.html", "./src/**/*.svelte"],
        options: {
            // Whitelisting some classes to avoid purge
            safelist: [/svelte-/, /^bg-/, /^text-/, /^border-/, /^via-/, /^from-/, /^to-/]
        }
    }
};