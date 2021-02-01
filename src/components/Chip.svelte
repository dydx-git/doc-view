<script>
  import Chip from "@fouita/chip";

  export let mildError = false,
    severeError = false,
    infoMsg = false,
    warnMsg = false,
    actionSuccess = false,
    internalSuccess = false;

  $: if (
    mildError ||
    severeError ||
    infoMsg ||
    actionSuccess ||
    internalSuccess ||
    warnMsg
  ) {
    setTimeout(() => (mildError = false), 2000);
    setTimeout(() => (severeError = false), 2000);
    setTimeout(() => (infoMsg = false), 2000);
    setTimeout(() => (actionSuccess = false), 2000);
    setTimeout(() => (internalSuccess = false), 2000);
    setTimeout(() => (warnMsg = false), 2000);
  }
</script>

<div class="absolute left-3/4">
  {#if mildError}
    <div>
      <Chip
        outline
        rounded="md"
        color="red"
        size="l"
        onDelete="{() => (mildError = false)}">
        <div slot="avatar">
          <img
            class="w-5 h-5 mx-2"
            alt="close chip"
            src="/img/icons/{localStorage.theme}/crossed.svg" />
        </div>
        <p class="text-sm font-base">
          <slot>The initiated action did not complete succesfully</slot>
        </p>
      </Chip>
    </div>
  {/if}

  {#if severeError}
    <Chip
      rounded="md"
      color="red"
      size="xl"
      onDelete="{() => (severeError = false)}">
      <div slot="avatar">
        <img
          class="w-5 h-5 mx-2"
          alt="close chip"
          src="/img/icons/{localStorage.theme}/crossed.svg" />
      </div>
      <p class="text-sm font-base">
        <slot>The initiated action did not complete succesfully</slot>
      </p>
    </Chip>
  {/if}

  <div class="mt-4"></div>
  {#if infoMsg}
    <Chip
      outline
      rounded="md"
      color="orange"
      size="xl"
      onDelete="{() => (infoMsg = false)}">
      <img
        class="w-5 h-5 mx-2"
        alt="close chip"
        src="/img/icons/{localStorage.theme}/warning.svg" />
      <slot
        ><div class="py-2">
          This is an info message
          <div class="text-sm font-base">
            More information about the message can be found
            <a href="/#">here</a>
          </div>
        </div>
      </slot>
    </Chip>
  {/if}

  {#if warnMsg}
    <Chip
      rounded="md"
      color="orange"
      size="xl"
      onDelete="{() => (warnMsg = false)}">
      <div slot="avatar">
        <img
          class="w-5 h-5 mx-2"
          alt="close chip"
          src="/img/icons/{localStorage.theme}/warning.svg" />
      </div>
      <p class="text-sm font-base"><slot>This is an info message</slot></p>
    </Chip>
  {/if}

  {#if actionSuccess}
    <Chip
      outline
      rounded="md"
      color="green"
      size="xl"
      onDelete="{() => (actionSuccess = false)}">
      <div slot="avatar">
        <img
          class="w-5 h-5 mx-2"
          alt="close chip"
          src="/img/icons/{localStorage.theme}/check.svg" />
      </div>
      <p class="text-sm font-base"><slot>This is a success messsage</slot></p>
    </Chip>
  {/if}

  {#if internalSuccess}
    <Chip
      rounded="md"
      color="green"
      size="xl"
      onDelete="{() => (internalSuccess = false)}">
      <div slot="avatar">
        <img
          class="w-5 h-5 mx-2"
          alt="close chip"
          src="/img/icons/{localStorage.theme}/check.svg" />
      </div>
      <p class="text-sm font-base"><slot>This is a success messsage</slot></p>
    </Chip>
  {/if}
</div>
