<script>
  import { submitData } from "../services/postData.js";

  export let revisionData = [];
  export let orderId;

  let editable = false;

  let desc = "Enter revision notes";

  let postUrl;

  const handleNewRevision = (index) => {
    const node = document.getElementById(`revField${index}`);
    let revId = null;
    let description = null;
    if (node) {
      description = node.textContent || node.innerText;
      revId = revisionData[index].id;
      if (description == revisionData[index].desc) return;
    }
    postUrl = revId
      ? "https://test.dev/revision/update"
      : "https://test.dev/revision/create";

    description = description ? description : desc;

    if (!revId && (!description || description == "Enter revision notes")) {
      return;
    }

    submitData(postUrl, {
      desc: description,
      designid: orderId,
      id: revId,
    });
  };
</script>

<!-- component -->
<div class="relative w-full m-8">
  <div
    class="border-r-2 border-gray-500 absolute h-full top-0"
    style="left: 15px">
  </div>
  <ul class="list-none m-0 p-0">
    {#if Array.isArray(revisionData)}
      {#each revisionData as revision, i}
        <li class="mb-2">
          <div class="flex items-center mb-1">
            <div
              class="bg-green-500 rounded-full h-8 w-8 items-center justify-center flex z-50">
              {i + 1}
            </div>
            <div class="flex-1 ml-4 font-medium dark:text-truegray-50">
              {revision.date}
            </div>
          </div>
          <div
            class="ml-12 dark:text-truegray-50"
            id="revField{i}"
            contenteditable="{editable}"
            on:dblclick="{() => (editable = true)}"
            on:blur="{() => handleNewRevision(i)}">
            {revision.desc}
          </div>
        </li>
      {/each}
    {/if}
    <li class="mb-2">
      <div class="flex items-center mb-1">
        <div
          class="bg-green-500 rounded-full h-8 w-8 items-center justify-center flex z-50">
          N
        </div>
        <div class="flex-1 ml-4 font-medium dark:text-truegray-50">
          Add new revision
        </div>
      </div>
      <div
        class="ml-12 dark:text-truegray-50"
        contenteditable="true"
        on:blur="{handleNewRevision}"
        bind:textContent="{desc}">
        {desc}
      </div>
    </li>
  </ul>
</div>
