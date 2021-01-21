<script>
  import { onMount, onDestroy } from "svelte";
  import { getData } from "../services/fetchData.js";
  import Datatable from "../components/datatable/DataTable.svelte";
  import columns from "../components/datatable/column-data/employee-pending.js";
  import Spinner from "../components/Spinner.svelte";

  let isMounted = false;

  let allPromises;
  let fetchTopClientsLastWeek, fetchDesignCountPerWeek, fetchOrdersData;
  let topClients;
  let designCountPerWeek;
  let ordersData;

  const fetchData = async () => {
    fetchTopClientsLastWeek = getData(
      "https://doc-api.test/statistics/topClientsOfEmployee"
    );
    fetchDesignCountPerWeek = getData(
      "https://doc-api.test/statistics/designCountOfEmployee"
    );
    fetchOrdersData = getData("https://doc-api.test/order/employeePendingRead");

    [
      fetchDesignCountPerWeek,
      fetchTopClientsLastWeek,
      fetchOrdersData,
    ] = Promise.all([
      fetchDesignCountPerWeek,
      fetchTopClientsLastWeek,
      fetchOrdersData,
    ]);

    topClients = await fetchTopClientsLastWeek;
    designCountPerWeek = await fetchDesignCountPerWeek;
    ordersData = await fetchOrdersData;
  };

  onMount(() => {
    isMounted = true;
    fetchData();
  });

  onDestroy(() => {
    isMounted = false;
  });

  $: if (isMounted && topClients) {
    const getFirstName = (str) => str.split(" ").shift();

    new Chart(document.getElementById("topClientsLastWeek"), {
      type: "bar",
      data: {
        labels: topClients.label.map(getFirstName),
        datasets: [
          {
            label: "Design Count",
            data: topClients.data,
            backgroundColor: [
              "rgba(139, 0, 255, 0.6)",
              "rgba(254, 20, 146, 0.6)",
              "rgba(153, 244, 161, 0.6)",
              "rgba(255, 246, 212, 0.6)",
              "rgba(255, 208, 199, 0.6)",
            ],
            borderColor: [
              "purple",
              "hotpink",
              "green",
              "yellow",
              "red",
              "black",
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        scales: {
          yAxes: [
            {
              ticks: {
                beginAtZero: true,
              },
            },
          ],
        },
      },
    });
  }

  $: if (isMounted && designCountPerWeek) {
    new Chart(document.getElementById("designCount"), {
      type: "bar",
      data: {
        labels: designCountPerWeek.label,
        datasets: [
          {
            label: "Design Count",
            data: designCountPerWeek.data,
            backgroundColor: [
              "rgba(139, 0, 255, 0.6)",
              "rgba(254, 20, 146, 0.6)",
              "rgba(153, 244, 161, 0.6)",
              "rgba(255, 246, 212, 0.6)",
              "rgba(255, 208, 199, 0.6)",
            ],
            borderColor: [
              "purple",
              "hotpink",
              "green",
              "yellow",
              "red",
              "black",
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        scales: {
          yAxes: [
            {
              ticks: {
                beginAtZero: true,
              },
            },
          ],
        },
      },
    });
  }
</script>

{#await fetchDesignCountPerWeek && fetchOrdersData && fetchTopClientsLastWeek}
  <Spinner />
{/await}

<div class="w-full flex flex-col">
  <div class="w-full border-t flex flex-col">
    <main class="w-full flex-grow p-6">
      <h2 class="text-2xl font-semibold leading-tight">Dashboard</h2>

      <div class="flex flex-wrap mt-6">
        <div class="w-1/2 pr-0 lg:pr-2">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 font-medium
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">Top Clients Last Week</h5>
          </div>
          <div class="p-6 bg-white">
            <canvas id="topClientsLastWeek"></canvas>
          </div>
        </div>
        <div class="w-1/2 pl-0 lg:pl-2 mt-12 lg:mt-0">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 font-medium
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">Design Count Each Week</h5>
          </div>
          <div class="p-6 bg-white"><canvas id="designCount"></canvas></div>
        </div>
      </div>

      <div class="w-full">
        <Datatable
          title="Client Pending Designs"
          rows="{ordersData}"
          columns="{columns}"
          process="local" />
      </div>
    </main>
  </div>
</div>
