<script>
  import { onMount } from "svelte";
  import Quill from "quill";
  let quill = null;

  onMount(() => {
    let container = document.getElementById("editor");

    const toolbarOptions = [
        ['bold', 'italic', 'underline', 'strike'],

        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        [{ 'script': 'sub'}, { 'script': 'super' }],      // superscript/subscript

        [{ 'size': ['small', false, 'large', 'huge'] }],

        [{ 'color': [] }, { 'background': [] }],
        [{ 'align': [] }],

        ['clean']                                         // remove formatting button
    ];

    quill = new Quill(container, {
      modules: {
        toolbar: toolbarOptions
      },
      placeholder: "Type something...",
      theme: "snow", // or 'bubble'
    });

    quill.keyboard.addBinding(
        { key: 'S', ctrlKey: true, 
        handler: function (range, context) {
            let contents = JSON.stringify(quill.getContents());
        }
    });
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
        @apply h-screen
    }    
</style>
