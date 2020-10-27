<script>
  import { onMount } from "svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import Quill from "quill";
  import Spinner from "../components/Spinner.svelte";

  let fetchContents;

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
      submitData("https://doc-api.test/leads/write", contents);
    };

    const loadLeads = () => {
      fetchContents = getData("https://doc-api.test/leads/read");
      (async function () {
        let contentsData = await fetchContents;
        quill.setContents(JSON.parse(await contentsData));
      })();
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

    //load leads when page loads
    loadLeads();

    // Save periodically
    setInterval(function () {
      if (change.length() > 0) {
        saveLeads();
        change = new Delta();
      }
    }, 5 * 1000);
  });

  const truncateText = (event) => {
    event.preventDefault();

    let selectedText = window.getSelection().toString();

    let clipboardData =
      event.clipboardData ||
      window.clipboardData ||
      event.originalEvent.clipboardData;

    clipboardData.setData("Text", selectedText.slice(0, 50));

    console.log(selectedText.slice(0, 50));
  };
</script>

<svelte:head>
  <link href="//cdn.quilljs.com/1.3.6/quill.snow.css" rel="stylesheet" />
</svelte:head>

{#await fetchContents}
  <Spinner />
{/await}

<div class="container mx-auto px-8 py-8">
  <div id="editor" class="editor" on:copy="{(e) => truncateText(e)}" on:cut="{(e) => truncateText(e)}"></div>
</div>

<style>
  .editor {
    @apply h-screen shadow border-none rounded;
  }
</style>
