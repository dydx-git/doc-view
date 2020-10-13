<script>
  import { onMount, onDestroy } from "svelte";
  import { getData } from "../services/fetchData.js";
  import Spinner from "../components/Spinner.svelte";

  let isMounted = false;

  let allPromises;

  let topClients;
  let designCountPerWeek;

  const fetchData = () => {
    let fetchTopClientsLastWeek = getData(
      "http://doc-api.test/statistics/topClientsOfEmployee"
    );
    let fetchDesignCountPerWeek = getData(
      "http://doc-api.test/statistics/designCountOfEmployee"
    );

    allPromises = Promise.all([
      fetchDesignCountPerWeek,
      fetchTopClientsLastWeek,
    ]);

    (async function () {
      topClients = await fetchTopClientsLastWeek;
      designCountPerWeek = await fetchDesignCountPerWeek;
    })();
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

<div class="w-full flex flex-col h-screen overflow-y-hidden">
  <div class="w-full overflow-x-hidden border-t flex flex-col">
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

      <div class="w-full mt-12">
        <p class="text-xl pb-3 flex items-center">
          <i class="fas fa-list mr-3"></i>
          Latest Reports
        </p>
        <div class="bg-white overflow-auto">
          <table class="min-w-full bg-white">
            <thead class="bg-gray-800 text-white">
              <tr>
                <th
                  class="w-1/3 text-left py-3 px-4 uppercase font-semibold text-sm">
                  Name
                </th>
                <th
                  class="w-1/3 text-left py-3 px-4 uppercase font-semibold text-sm">
                  Last name
                </th>
                <th class="text-left py-3 px-4 uppercase font-semibold text-sm">
                  Phone
                </th>
                <th class="text-left py-3 px-4 uppercase font-semibold text-sm">
                  Email
                </th>
              </tr>
            </thead>
            <tbody class="text-gray-700">
              <tr>
                <td class="w-1/3 text-left py-3 px-4">Lian</td>
                <td class="w-1/3 text-left py-3 px-4">Smith</td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="tel:622322662">622322662</a>
                </td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="mailto:jonsmith@mail.com">jonsmith@mail.com</a>
                </td>
              </tr>
              <tr class="bg-gray-200">
                <td class="w-1/3 text-left py-3 px-4">Emma</td>
                <td class="w-1/3 text-left py-3 px-4">Johnson</td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="tel:622322662">622322662</a>
                </td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="mailto:jonsmith@mail.com">jonsmith@mail.com</a>
                </td>
              </tr>
              <tr>
                <td class="w-1/3 text-left py-3 px-4">Oliver</td>
                <td class="w-1/3 text-left py-3 px-4">Williams</td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="tel:622322662">622322662</a>
                </td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="mailto:jonsmith@mail.com">jonsmith@mail.com</a>
                </td>
              </tr>
              <tr class="bg-gray-200">
                <td class="w-1/3 text-left py-3 px-4">Isabella</td>
                <td class="w-1/3 text-left py-3 px-4">Brown</td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="tel:622322662">622322662</a>
                </td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="mailto:jonsmith@mail.com">jonsmith@mail.com</a>
                </td>
              </tr>
              <tr>
                <td class="w-1/3 text-left py-3 px-4">Lian</td>
                <td class="w-1/3 text-left py-3 px-4">Smith</td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="tel:622322662">622322662</a>
                </td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="mailto:jonsmith@mail.com">jonsmith@mail.com</a>
                </td>
              </tr>
              <tr class="bg-gray-200">
                <td class="w-1/3 text-left py-3 px-4">Emma</td>
                <td class="w-1/3 text-left py-3 px-4">Johnson</td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="tel:622322662">622322662</a>
                </td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="mailto:jonsmith@mail.com">jonsmith@mail.com</a>
                </td>
              </tr>
              <tr>
                <td class="w-1/3 text-left py-3 px-4">Oliver</td>
                <td class="w-1/3 text-left py-3 px-4">Williams</td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="tel:622322662">622322662</a>
                </td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="mailto:jonsmith@mail.com">jonsmith@mail.com</a>
                </td>
              </tr>
              <tr class="bg-gray-200">
                <td class="w-1/3 text-left py-3 px-4">Isabella</td>
                <td class="w-1/3 text-left py-3 px-4">Brown</td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="tel:622322662">622322662</a>
                </td>
                <td class="text-left py-3 px-4">
                  <a
                    class="hover:text-blue-500"
                    href="mailto:jonsmith@mail.com">jonsmith@mail.com</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</div>
