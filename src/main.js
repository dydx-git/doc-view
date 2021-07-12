import App from "./App.svelte";

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js')
    .then((reg) => {
      // registration worked
      console.log('Registration succeeded.');
    }).catch((error) => {
      // registration failed
      console.log('Registration failed with ' + error);
    });
}

const app = new App({
  target: document.body,
});

export default app;
