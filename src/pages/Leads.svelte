<script>
  import { onMount } from "svelte";
  import { getData } from "../services/fetchData.js";
  import { submitData } from "../services/postData.js";
  import Quill from "quill";
  import Spinner from "../components/Spinner.svelte";

  let fetchContents;
  let openTab = 1;
  let quill;
  let change;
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
    submitData("https://doc-api.test/leads/write", {
      pageNum: openTab,
      content: contents,
    });
  };

  const loadLeads = () => {
    fetchContents = getData(`https://doc-api.test/leads/read/${openTab}`);
    (async function () {
      let contentsData = await fetchContents;
      quill.setContents(JSON.parse(contentsData));
    })();
  };

  const destroyCurrentEditorToolbar = (currentTab) => {
    const toolbar = document.querySelector(`#editor${currentTab}`);

    if (!toolbar) return false;

    toolbar.parentNode.removeChild(
      toolbar.parentNode.getElementsByClassName("ql-toolbar ql-snow")[0]
    );
    toolbar.parentNode.getElementsByClassName("ql-editor")[0].remove();
  };

  const toggleTabs = (tabNumber) => {
    if (quill) {
      if (tabNumber == openTab) return false;

      destroyCurrentEditorToolbar(openTab);
    }

    openTab = tabNumber;
    quill = new Quill(`#editor${tabNumber}`, {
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

    quill.on("text-change", function (delta) {
      change = change.compose(delta);
    });

    quill.keyboard.addBinding({
      key: "S",
      ctrlKey: true,
      handler: saveLeads,
    });

    loadLeads();
  };

  const truncateText = (event) => {
    event.preventDefault();

    let selectedText = window.getSelection().toString();

    let clipboardData =
      event.clipboardData ||
      window.clipboardData ||
      event.originalEvent.clipboardData;

    clipboardData.setData("Text", selectedText.slice(0, 50));
  };

  onMount(() => {
    const Delta = Quill.import("delta");
    change = new Delta();

    toggleTabs(1);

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

{#await fetchContents}
  <Spinner />
{/await}

<div class="container mx-auto px-8 py-8">
  <div class="flex flex-wrap">
    <div class="w-full">
      <ul class="flex mb-0 list-none flex-wrap pt-3 pb-4 flex-row">
        <li class="-mb-px mr-2 last:mr-0 flex-auto text-center">
          <button
            class="px-5 py-3 rounded-md text-base font-medium leading-5 text-gray-900 focus:outline-none focus:bg-gray-400 transition duration-150 ease-in-out {openTab === 1 ? 'bg-gray-300 focus:outline-orange' : 'hover:bg-gray-200'}"
            on:click="{() => toggleTabs(1)}">
            Leads 1
          </button>
        </li>
        <li class="-mb-px mr-2 last:mr-0 flex-auto text-center">
          <button
            class="px-5 py-3 rounded-md text-base font-medium leading-5 text-gray-900 hover:bg-gray-200 focus:outline-none focus:bg-gray-400 transition duration-150 ease-in-out {openTab === 2 ? 'bg-gray-300 focus:outline-orange' : 'hover:bg-gray-200'}"
            on:click="{() => toggleTabs(2)}">
            Leads 2
          </button>
        </li>
        <li class="-mb-px mr-2 last:mr-0 flex-auto text-center">
          <button
            class="px-5 py-3 rounded-md text-base font-medium leading-5 text-gray-900 hover:bg-gray-200 focus:outline-none focus:bg-gray-400 transition duration-150 ease-in-out {openTab === 3 ? 'bg-gray-300 focus:outline-orange' : 'hover:bg-gray-200'}"
            on:click="{() => toggleTabs(3)}">
            Leads 3
          </button>
        </li>
      </ul>
      <div
        class="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
        <div class="px-4 py-5 flex-auto">
          <div class="tab-content tab-space">
            <div class="{openTab === 1 ? 'block' : 'hidden'}">
              <div
                id="editor1"
                class="editor"
                on:copy="{(e) => truncateText(e)}"
                on:cut="{(e) => truncateText(e)}"></div>
            </div>
            <div class="{openTab === 2 ? 'block' : 'hidden'}">
              <div
                id="editor2"
                class="editor"
                on:copy="{(e) => truncateText(e)}"
                on:cut="{(e) => truncateText(e)}"></div>
            </div>
            <div class="{openTab === 3 ? 'block' : 'hidden'}">
              <div
                id="editor3"
                class="editor"
                on:copy="{(e) => truncateText(e)}"
                on:cut="{(e) => truncateText(e)}"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .editor {
    @apply h-screen shadow border-none rounded;
  }
</style>
