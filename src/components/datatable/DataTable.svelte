<script>
  import { beforeUpdate, createEventDispatcher, onMount } from "svelte";
  import Paginate from "./Paginate.svelte";
  import { debounce } from "./debounce";
  import * as local from "./local";
  import { getRelativeTime } from "./relative-time";
  import { collect, exportExcel, print, extractContent } from "./data-grid";
  import { immerStore } from "./stores";
  import { writable } from "../../helpers/localStorageStore.js";
  import {
    capitalizeFirstLetter,
    range,
    randomIntFromInterval,
  } from "../../helpers/functions.js";
  import RowSorter from "./rowsorter.min.js";
  import { submitData } from "../../services/postData";

  export let title = "";
  export let clickable = true;
  export let printable = true;
  export let exportable = true;
  export let searchInputRef = null;
  export let searchInput = "";

  export let columnToCustomize;
  export let customizedTargetColor;

  export let draggable = false;

  export let sortable = true;
  export let sortColumn = -1;
  export let sortType = "desc";

  export let defaultPerPageStore = writable("defaultPerPageStore", 0);
  export let currentPerPage = 15;
  export let perPageOptions = [];
  export let currentPage = 1;
  export let rowCount = 0;
  export let pageCount = 0;
  export let selected = 0;
  export let perPage = [15, 20, 30, 40, 50];
  export let paginate = { size: perPage[0], page: 1 };
  export let defaultPerPage = $defaultPerPageStore;

  export let columns = [];
  export let process = "server";
  // local
  export let rows = [];
  export let paginatedRows = [];
  // server
  export let paged = { paginate: paginate };
  export let getList = null;

  const dispatch = createEventDispatcher();
  const isServerProcess = process === "server";

  const paginated = immerStore({
    paginatedRows,
    rows,
    paginate,
    size: currentPerPage,
    page: currentPage,
  });

  export const handleKeydown = (e) => {
    if (e.key === "/" && e.altKey) {
      searchInputRef.focus();
      searchInput = "";
    }
  };

  export function setSortIcon(index) {
    if (!sortable) return;
    if (sortColumn === index) {
      sortType = sortType === "asc" ? "desc" : "asc";
    } else {
      sortType = "asc";
      sortColumn = index;
    }
    (sortType = "desc"), (sortColumn = sortColumn);
  }

  export function setPerPageOptions() {
    let options = perPage;
    // Force numbers
    options = options.map((v) => parseInt(v));
    // Set current page to first value
    currentPerPage = options[0];
    // Sort options
    options.sort((a, b) => a - b);
    // And add "All"
    options.push(-1);
    // If defaultPerPage is provided and it's a valid option, set as current per page
    if (options.indexOf(defaultPerPage) > -1) {
      currentPerPage = parseInt(defaultPerPage);
    }
    console.log("currentPerPage", currentPerPage, options);
    (currentPerPage = currentPerPage), (perPageOptions = options);
  }

  export function click(row) {
    // the rowsorter initializer shouldn't be here
    // it should only be initialized in onMount
    // however it fails to work if we nav to another
    // page containing a table and then nav back
    // here. So, putting it here until I can fix that.
    if (draggable) {
      // new RowSorter("#datatable", {
      //   handler: "td.sorter",
      //   onDrop: function (tbody, row, new_index, old_index) {
      //     const table = tbody.nodeName === "TBODY" ? tbody.parentNode : tbody;
      //     console.log(old_index + ":" + new_index);
      //     old_index = old_index + 1;
      //     new_index = new_index || new_index + 1;
      //     const isDraggingDown = old_index < new_index;
      //     new_index = !isDraggingDown ? new_index + 2 : new_index;
      //     old_index = !isDraggingDown ? old_index + 1 : old_index;
      //     console.log(old_index + ":" + new_index);
      //     const rowsDisplacedIndices = range(old_index, new_index);
      //     const rowsDisplaced = [];
      //     const draggedRow = table.rows[new_index];
      //     for (let index = 0; index < rowsDisplacedIndices.length; index++) {
      //       const element = rowsDisplacedIndices[index];
      //       const draggedRowSerial = parseInt(draggedRow.dataset.serial);
      //       const displacementInfo = {
      //         oldData: table.rows[element].id,
      //         newData: isDraggingDown ? draggedRowSerial + (index + 1) : draggedRowSerial - (index + 1),
      //       };
      //       console.log(table.rows[element]);
      //       rowsDisplaced.push(displacementInfo);
      //     }
      //     rowsDisplaced.push({
      //       oldData: row.id,
      //       newData: draggedRow.dataset.serial,
      //     });
      //     submitData("https://doc-api.test/order/reorder", rowsDisplaced);
      //   },
      // });
    }
    if (!clickable) {
      return;
    }
    if (getSelection().toString()) {
      // Return if some text is selected instead of firing the row-click event.
      return;
    }
    dispatch("row-click", row);
  }

  export function sort(index) {
    if (index > -1) {
      setSortIcon(index);
      getPaged({ colName: columns[index].field, direction: sortType });
    }
  }

  function hasDuplicates(array) {
    return new Set(array).size !== array.length;
  }

  function getRowSerials(table) {
    const indexToSerialObj = {};

    for (let index = 1; index < table.rows.length; index++) {
      indexToSerialObj[index] = parseInt(table.rows[index].dataset.serial);
    }

    return indexToSerialObj;
  }

  function getUniqueBoundedSerial(table, row) {
    const draggedRowIndex = [...table.rows].indexOf(row);
    const itemBeforeDraggedRow = draggedRowIndex - 1;
    const itemAfterDraggedRow = draggedRowIndex + 1;
    const upperBound =
      table.rows[itemBeforeDraggedRow].dataset.serial || row.dataset.serial;
    const lowerBound = table.rows[itemAfterDraggedRow].dataset.serial;
    let possibleUniqueSerial = randomIntFromInterval(
      parseInt(lowerBound) + 1,
      parseInt(upperBound) - 1
    );

    // if (hasDuplicates(rowItemSerials)) {
    //   console.log('Offending row: ');
    //   console.log(rowItemSerials);
    // }
    return possibleUniqueSerial;
  }

  function containsOutlier(dataObject) {
    const dataKeys = Object.keys(dataObject);

    for (let i = 0; i < dataKeys.length; i++) {
      const firstElementIndex = dataKeys[i];
      const secondElementIndex = dataKeys[i + 1];
      if (dataObject[firstElementIndex] < dataObject[secondElementIndex]) {
        return [firstElementIndex, secondElementIndex];
      }
    }

    return false;
  }

  // Returns swapped values if only one swap is required to sort
  function almostSorted(unsortedObj) {
    const A = Object.values(unsortedObj);

    for (var i = 1; i < A.length; ++i) {
      // Look for an inverted adjacent pair.
      if (A[i - 1] <= A[i]) {
        continue;
      }
      var x = A[i - 1],
        left = i - 1;
      // If x is one of a sequence of identical elements, take the leftmost.
      while (left - 1 >= 0 && A[left - 1] == x) {
        --left;
      }
      // Scan past the inverted pair for the earliest element no smaller than x.
      for (++i; i < A.length; ++i) {
        if (A[i] >= x) {
          break; // If we never break here, i will be equal to A.length.
        }
      }
      // Let y be the element before the earliest element no smaller than x.
      var right = i - 1,
        y = A[right];
      // Swap x and y.
      A[left] = y;
      A[right] = x;
      // Is the array sorted now?
      for (i = left == 0 ? 1 : left; i < A.length; ++i) {
        if (A[i - 1] > A[i]) {
          return false;
        }
      }
      const swap1Key = Object.keys(unsortedObj).find(
        (key) => unsortedObj[key] === y
      );
      const swap2Key = Object.keys(unsortedObj).find(
        (key) => unsortedObj[key] === x
      );
      return [swap1Key, swap2Key]; // One swap was enough to sort the array.
    }
    return [swap1Key, swap2Key]; // The array is already sorted.
  }

  function orderCorrector(table) {
    const rowItemSerials = getRowSerials(table);
    const outlierRowIndices = almostSorted(rowItemSerials);

    console.log(outlierRowIndices);

    if (!outlierRowIndices) {
      return [];
    }

    console.log("inconsistency found in: ");

    const firstOutlier = table.rows[outlierRowIndices[0]];
    const secondOutlier = table.rows[outlierRowIndices[1]];
    console.log(firstOutlier);
    console.log(secondOutlier);
    console.log(rowItemSerials);
    [firstOutlier.dataset.serial, secondOutlier.dataset.serial] = [
      secondOutlier.dataset.serial,
      firstOutlier.dataset.serial,
    ];

    return [
      {
        oldData: firstOutlier.id,
        newData: firstOutlier.dataset.serial,
      },
      {
        oldData: secondOutlier.id,
        newData: secondOutlier.dataset.serial,
      },
    ];
  }

  onMount(() => {
    setPerPageOptions();
    !sortable || sort(0); // fix this
    if (draggable) {
      new RowSorter("#datatable", {
        handler: "td.sorter",
        onDrop: function (tbody, row, new_index, old_index) {
          const table = tbody.nodeName === "TBODY" ? tbody.parentNode : tbody;

          const draggedRowSerial = getUniqueBoundedSerial(table, row);
          row.dataset.serial = draggedRowSerial;

          old_index = old_index + 1;
          const isDraggingDown = old_index < new_index;
          new_index = !isDraggingDown ? new_index + 2 : new_index;
          const rowsDisplacedIndices = range(old_index, new_index);
          const rowsDisplaced = [];

          for (let index = 0; index < rowsDisplacedIndices.length; index++) {
            const element = rowsDisplacedIndices[index];
            const offset = rowsDisplacedIndices.length - index;
            const newSerial = isDraggingDown
              ? draggedRowSerial + offset * 8
              : draggedRowSerial - (index * 8 + 1);
            table.rows[element].dataset.serial = newSerial;

            rowsDisplaced.push({
              oldData: table.rows[element].id,
              newData: newSerial,
            });
          }
          rowsDisplaced.push({
            oldData: row.id,
            newData: draggedRowSerial,
          });
          // const corrections = orderCorrector(table);
          // const reorderData = [...rowsDisplaced, ...corrections];
          submitData("https://doc-api.test/order/reorder", rowsDisplaced);
        },
      });
    }
  });

  function getPagedLocal(props, pred) {
    const values = local.getPaged(props, pred, {
      paginate,
      selected,
      currentPage,
      currentPerPage,
      sortable,
      sortColumn,
      sortType,
      searchInput,
      rowCount,
      pageCount,
      rows,
      columns,
    });
    ({
      paginate,
      selected,
      currentPage,
      currentPerPage,
      sortable,
      sortColumn,
      sortType,
      searchInput,
      rowCount,
      pageCount,
      rows,
      paginatedRows,
    } = values);
    update(paginatedRows, currentPerPage, selectedPage);
  }

  function getPagedServer(props, pred, paged, cb) {
    const { paginate, getList } = paged;
    if (getList && (!pred || pred(paginate))) {
      const p = Object.assign({}, paginate, props);
      getList(p).then((data) => {
        console.log("getPagedServer ", data);
        cb(data);
      });
    }
  }

  function updateServer(paged) {
    const { paginate } = paged;
    rowCount = paginate.total;
    pageCount = paginate.pages;
    currentPage = paginate.page;
    if (paged.getList) {
      getList = paged.getList;
    }
  }

  function updatePaged(data) {
    updateServer(data);
    update(data.rows, data.paginate.size, data.paginate.page);
  }

  function getPaged(props, pred) {
    console.log("props", props);

    if (isServerProcess) {
      getPagedServer(props, pred, { paginate, getList }, updatePaged);
    } else {
      getPagedLocal(props, pred);
    }
  }

  $: selectedPage = selected + 1;
  let previous;
  function update(paginatedRows, size, page) {
    paginated.update(($paginated) => {
      $paginated.paginatedRows = paginatedRows;
      $paginated.rows = rows;
      $paginated.size = size;
      $paginated.page = page;
    });
    previous = $paginated;
  }

  $: {
    if (previous) {
      if (!isServerProcess && rows !== previous.rows) {
        getPaged({ rows });
      }
      if (currentPerPage !== previous.size) {
        getPaged({ size: currentPerPage });
        defaultPerPageStore.set(currentPerPage);
      }
      if (selectedPage !== previous.page) {
        getPaged({ page: selectedPage }, (x) => x.page != selectedPage);
        paginate.page = selectedPage;
      }
    }
    previous = $paginated;
  }

  let prevPaged;
  $: if (paged.rows && paged !== prevPaged) {
    updatePaged(paged);
    prevPaged = paged;
  }

  let prevSearchInput = "";
  beforeUpdate(() => {
    if (searchInput != prevSearchInput) {
      debounce(() => {
        if (searchInput != prevSearchInput) {
          console.log("searchInput changed", searchInput);
          getPaged({ searchText: searchInput });
          prevSearchInput = searchInput;
        }
      }, 400)();
    }
  });
</script>

<!-- component starts here -->
<div class="container mx-auto px-4 sm:px-8">
  <div class="py-8">
    <div>
      <h2 class="text-2xl font-semibold leading-tight">{title}</h2>
    </div>
    <div class="my-2 flex sm:flex-row flex-col">
      <div class="flex flex-row mb-1 sm:mb-0">
        <div class="relative">
          <select
            class="h-10 rounded-l border block w-full bg-white border-gray-400
            border-dotted text-gray-700 py-2 px-2 leading-tight
            focus:outline-none focus:bg-white focus:border-gray-500"
            bind:value="{currentPerPage}">
            {#each perPageOptions as option, x}
              <option value="{option}">{option === -1 ? 'All' : option}</option>
            {/each}
          </select>
        </div>
      </div>
      <div class="block relative">
        <span class="h-full absolute inset-y-0 left-0 flex items-center pl-2">
          <svg viewBox="0 0 24 24" class="h-4 w-4 fill-current text-gray-500">
            <path
              d="M10 4a6 6 0 100 12 6 6 0 000-12zm-8 6a8 8 0 1114.32 4.906l5.387
              5.387a1 1 0 01-1.414 1.414l-5.387-5.387A8 8 0 012 10z"></path>
          </svg>
        </span>
        <input
          placeholder="Search"
          type="search"
          id="search-input"
          bind:this="{searchInputRef}"
          bind:value="{searchInput}"
          class="appearance-none rounded-r rounded-l sm:rounded-l-none border
          border-gray-400 border-dashed block pl-8 pr-8 py-2 h-10 w-full
          bg-white text-sm placeholder-gray-400 text-gray-700 focus:bg-white
          focus:placeholder-gray-600 focus:text-gray-700 focus:outline-none" />
      </div>
      {#if printable}
        <div class="mx-2 h-10 w-10">
          <a href="#!" on:click="{() => print(columns, rows)}">
            <div class="mx-auto">
              <img
                class="h-10 w-10"
                src="https://localhost/doc/public/img/icons/pdf.svg"
                alt="" />
            </div>
          </a>
        </div>
      {/if}
      {#if exportable}
        <div class="h-10 w-10">
          <a href="#!" on:click="{() => exportExcel(columns, rows, title)}">
            <div class="mx-auto">
              <img
                class="h-10 w-10"
                src="https://localhost/doc/public/img/icons/excel.svg"
                alt="" />
            </div>
          </a>
        </div>
      {/if}
      <div class="m-auto">
        <slot name="info" />
      </div>
      <div class="flex ml-auto">
        <slot name="action-button" />
      </div>
    </div>

    <div class="-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto">
      <div class="inline-block min-w-full shadow-md rounded-lg overflow-hidden">
        <table class="min-w-full leading-normal" id="datatable">
          <thead>
            <tr>
              {#each columns as column, x}
                <th
                  on:click="{() => sort(x)}"
                  class="{sortable ? 'sorting ' : ''}
                  {sortColumn === x ? (sortType === 'desc' ? 'sorting-desc' : 'sorting-asc') : ''}
                  {column.numeric ? 'hidden numeric' : ''} px-5 py-3 border-b-2
                  border-gray-200 bg-gray-100 text-left text-xs font-semibold
                  text-gray-600 uppercase tracking-wider"
                  style="width: {column.width ? column.width : 'auto'}">
                  {column.label}
                </th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each $paginated.paginatedRows as row, y}
              <tr
                id="{collect(row, 'designid')}"
                data-serial="{collect(row, 'serial')}"
                class="{clickable ? 'clickable' : ''}"
                on:click="{(e) => click({ target: e.target, row })}">
                {#each columns as column, x}
                  <td
                    class="pl-5 border-b {column.numeric ? 'hidden numeric' : ''}
                    {column.field === 'date' && draggable ? 'sorter py-1 unselectable' : ''}
                    border-gray-200 bg-white text-sm">
                    {#if columnToCustomize && String(column.field).includes(columnToCustomize)}
                      {#if customizedTargetColor}
                        <span
                          class="relative inline-block px-3 py-1 font-semibold
                          text-{collect(customizedTargetColor, extractContent(collect(row, column.field)))}-900
                          leading-tight">
                          <span
                            aria-hidden
                            class="absolute inset-0 bg-{collect(customizedTargetColor, extractContent(collect(row, column.field)))}-200
                            opacity-50 rounded-full"></span>
                          <p class=" truncate relative">
                            {#if column.html}
                              {@html collect(row, column.field)}
                            {:else}{collect(row, column.field)}{/if}
                          </p>
                        </span>
                      {/if}
                    {:else}
                      <p class="truncate text-gray-900 whitespace-no-wrap">
                        {#if column.field === 'date'}
                          {capitalizeFirstLetter(getRelativeTime(new Date(collect(row, column.field))))}
                        {:else if column.html}
                          {@html collect(row, column.field)}
                        {:else}{collect(row, column.field)}{/if}
                      </p>
                    {/if}
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
        <div
          class="px-5 py-5 bg-white border-t flex flex-col xs:flex-row
          items-center xs:justify-between ">
          <span class="text-xs xs:text-sm text-gray-900">
            Showing
            {(currentPage - 1) * currentPerPage ? (currentPage - 1) * currentPerPage : 1}
            to
            {Math.min(rowCount, currentPerPage * currentPage)}
            of
            {rowCount}
            entries
          </span>
          <div class="inline-flex mt-2 xs:mt-0">
            <Paginate
              bind:pageCount
              marginPages="2"
              pageRange="4"
              bind:selected
              containerClass="inline-flex mt-2 xs:mt-0"
              prevClass="text-sm mr-2 shadow bg-gray-300 border-none
              hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-l"
              nextClass="text-sm bg-gray-300 border-none hover:bg-gray-400
              text-gray-800 font-semibold py-2 px-4 shadow rounded-r">
              <button>Prev</button>
              <button>Next</button>
            </Paginate>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
<!-- component ends here -->

<svelte:window on:keydown="{handleKeydown}" />

<style>
  .unselectable {
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    -khtml-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
  }

  .icon {
    color: black;
    width: 16px;
    height: 16px;
  }

  .truncate {
    max-width: 200px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  table.sorting-table {
    cursor: ns-resize;
    box-shadow: 0 0 16px rgba(0, 0, 0, 0.2);
  }
  table tr.sorting-row td {
    background-color: #8b8;
  }
  table td.sorter {
    cursor: ns-resize;
  }

  table.sorting-table tbody tr:not(.sorting-row) td {
    opacity: 0.2;
  }
</style>
