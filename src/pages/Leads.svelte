<script>
  import { onMount } from "svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import Quill from "quill";

  onMount(() => {
    const Delta = Quill.import("delta");

    const toolbarOptions = [
      ["save", "load"],
      ["bold", "italic", "underline", "strike"],

      [{ list: "ordered" }, { list: "bullet" }],
      [{ script: "sub" }, { script: "super" }], // superscript/subscript

      [{ size: ["small", false, "large", "huge"] }],

      [{ color: [] }, { background: [] }],
      [{ align: [] }],

      ["clean"], // remove formatting button
    ];

    const saveLeads = () => {
      let contents = JSON.stringify(quill.getContents());
      submitData("http://localhost/doc-api/leads/write", contents);
      console.log("changes saved");
    };

    const loadLeads = () => {
      let contents = getData("http://localhost/doc-api/leads/read");
      console.log("loaded");
    };

    let quill = new Quill("#editor", {
      modules: {
        toolbar: {
          container: toolbarOptions,
          handlers: {
            save: saveLeads,
            load: loadLeads,
          },
        },
      },
      placeholder: "Type something...",
      theme: "snow", // or 'bubble'
    });

    let change = new Delta();
    quill.on("text-change", function (delta) {
      change = change.compose(delta);
    });

    quill.keyboard.addBinding({
      key: "S",
      ctrlKey: true,
      handler: saveLeads,
    });

    // Save periodically
    setInterval(function () {
      if (change.length() > 0) {
        saveLeads();
        change = new Delta();
      }
    }, 5 * 1000);
  });
</script>

<svelte:head>
  <link href="//cdn.quilljs.com/1.3.6/quill.snow.css" rel="stylesheet" />
</svelte:head>

<div class="container mx-auto px-8 py-8">
  <div id="editor" class="editor"></div>
</div>

<style>
  .editor {
    @apply h-screen;
  }
</style>
