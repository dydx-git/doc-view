<script>
  import { onMount, onDestroy } from "svelte";
  import { getData } from "../services/fetchData.js";
  import Spinner from "../components/Spinner.svelte";
  import Select from "../components/select/Select.svelte";
  import Switch from "../components/Switch.svelte";
  import Chart from "chart.js";
  import { avgWeeklyJobsStore, avgJobPriceStore } from "./stores/index";
  import { appTheme } from "../stores/index";
  import {
    groupBy,
    formatSalesContributionLineChartData,
    formatSalesContributionBarChartData,
  } from "../helpers/functions";

  let isMounted = false;

  let fetchLastWeekCompare,
    fetchAvgWeeklyJobs,
    fetchAvgJobPrice,
    fetchClientsStatusInfo,
    fetchEmployeesJobContribution,
    fetchRevenueByCompany,
    fetchMonthlyRevenueDetails,
    fetchVendors,
    fetchRepWithMostNewClients,
    fetchVendorAverage;

  let revenueByCompanyChart,
    monthlyRevenueDetailsChart,
    employeeContributionChart,
    employeesJobsContributionThisMonthChart,
    topClientsChart;

  const charts = new Map();

  const salesContributionModeEnum = { false: "count", true: "revenue" };
  Object.freeze(salesContributionModeEnum);
  let salesContributionMode = false;

  let lastWeekCompare;
  let avgWeeklyJobs;
  let avgJobPrice;

  let newClients;
  let departedClients;
  let slowerClients;
  let topClients;
  let oneTimeClients;

  let repWithMostNewClients;
  let employeesJobsContribution;
  let employeesJobsContributionThisMonth;

  let revenueByCompany;

  let monthlyRevenueDetails;

  let vendorAverage;

  let vendorsData;
  let vendorIdForSummary = 11;
  let monthAgoForSummary = 1;
  let vendorSummary;
  let workingDays;

  let olderAvgWeeklyJobs = $avgWeeklyJobsStore;
  let olderAvgJobPrice = $avgJobPriceStore;

  let currentDate = new Date();

  const monthsData = [
    { value: 1, label: "Last Month" },
    { value: 2, label: "2 months ago" },
    { value: 3, label: "3 months ago" },
    { value: 4, label: "4 months ago" },
    { value: 5, label: "5 months ago" },
  ];

  const fetchContributionStats = async () => {
    if (
      !employeeContributionChart ||
      !employeesJobsContributionThisMonth ||
      !topClientsChart
    ) {
      return;
    }
    const dataMode = salesContributionModeEnum[salesContributionMode];

    fetchClientsStatusInfo = getData(
      `https://test.dev/statistics/read/${dataMode}`
    );
    fetchEmployeesJobContribution = getData(
      `https://test.dev/statistics/salesContributionByEmployee/${dataMode}`
    );

    [fetchClientsStatusInfo, fetchEmployeesJobContribution] = await Promise.all(
      [fetchClientsStatusInfo, fetchEmployeesJobContribution]
    );

    (async function () {
      employeesJobsContribution = await fetchEmployeesJobContribution.json();

      let clientsInfo = await fetchClientsStatusInfo.json();
      topClients = clientsInfo.top;
    })();
    employeeContributionChart.destroy();
    employeesJobsContributionThisMonthChart.destroy();
    topClientsChart.destroy();
  };

  $: if (isMounted && salesContributionModeEnum[salesContributionMode]) {
    fetchContributionStats();
  }

  const fetchData = async () => {
    const dataMode = salesContributionModeEnum[salesContributionMode];

    fetchLastWeekCompare = getData(
      "https://test.dev/statistics/compareLastWeekJobs"
    );
    fetchAvgWeeklyJobs = getData("https://test.dev/statistics/avgWeeklyJobs");
    fetchRepWithMostNewClients = getData(
      "https://test.dev/statistics/repWithMostNewClients"
    );
    fetchAvgJobPrice = getData("https://test.dev/statistics/avgJobPrice");
    fetchClientsStatusInfo = getData(
      `https://test.dev/statistics/read/${dataMode}`
    );
    fetchEmployeesJobContribution = getData(
      `https://test.dev/statistics/salesContributionByEmployee/${dataMode}`
    );
    fetchRevenueByCompany = getData(
      "https://test.dev/statistics/revenueByCompany"
    );
    fetchMonthlyRevenueDetails = getData(
      "https://test.dev/statistics/monthlyRevenueDetails"
    );
    fetchVendors = getData("https://test.dev/entity/read/vendor");
    fetchVendorAverage = getData("https://test.dev/statistics/vendorAverage");

    [
      fetchLastWeekCompare,
      fetchAvgWeeklyJobs,
      fetchAvgJobPrice,
      fetchClientsStatusInfo,
      fetchEmployeesJobContribution,
      fetchRevenueByCompany,
      fetchMonthlyRevenueDetails,
      fetchVendors,
      fetchRepWithMostNewClients,
      fetchVendorAverage,
    ] = await Promise.all([
      fetchLastWeekCompare,
      fetchAvgWeeklyJobs,
      fetchAvgJobPrice,
      fetchClientsStatusInfo,
      fetchEmployeesJobContribution,
      fetchRevenueByCompany,
      fetchMonthlyRevenueDetails,
      fetchVendors,
      fetchRepWithMostNewClients,
      fetchVendorAverage,
    ]);

    (async function () {
      lastWeekCompare = await fetchLastWeekCompare.json();
      avgWeeklyJobs = await fetchAvgWeeklyJobs.json();
      avgJobPrice = await fetchAvgJobPrice.json();

      employeesJobsContribution = await fetchEmployeesJobContribution.json();

      revenueByCompany = await fetchRevenueByCompany.json();
      monthlyRevenueDetails = await fetchMonthlyRevenueDetails.json();

      vendorAverage = await fetchVendorAverage.json();
      vendorsData = await fetchVendors.json();
      repWithMostNewClients = await fetchRepWithMostNewClients.json();
      let clientsInfo = await fetchClientsStatusInfo.json();
      topClients = clientsInfo.top;
      departedClients = groupBy(clientsInfo.departing, "salesrep");
      newClients = groupBy(clientsInfo.new, "salesrep");
      slowerClients = groupBy(clientsInfo.slow, "salesrep");
      oneTimeClients = groupBy(clientsInfo.oneTime, "salesrep");
    })();
  };

  const fetchVendorSummary = async () => {
    let fetchSummary = getData(
      `https://test.dev/statistics/vendorSummary/${vendorIdForSummary}/${monthAgoForSummary}`
    );
    let fetchWorkingDays = getData(
      `https://test.dev/statistics/workingDays/${monthAgoForSummary}`
    );
    [fetchSummary, fetchWorkingDays] = await Promise.all([
      fetchSummary,
      fetchWorkingDays,
    ]);
    vendorSummary = await fetchSummary.json();
    workingDays = await fetchWorkingDays.json();
  };

  const storeNumericalStats = async () => {
    // this function may not need to be async. TODO
    if (avgWeeklyJobs) {
      if (olderAvgWeeklyJobs == 0 || currentDate.getDay() == 1)
        avgWeeklyJobsStore.set(await avgWeeklyJobs);
    }

    if (avgJobPrice) {
      if (olderAvgJobPrice == 0 || currentDate.getDay() == 1)
        avgJobPriceStore.set(await avgJobPrice);
    }
  };

  onMount(() => {
    isMounted = true;
    fetchData();
    fetchVendorSummary();
    storeNumericalStats();
  });

  onDestroy(() => {
    isMounted = false;
  });

  $: if (vendorIdForSummary || monthAgoForSummary) {
    fetchVendorSummary();
  }

  $: employeesJobsContributionThisMonth = formatSalesContributionBarChartData(
    employeesJobsContribution
  );

  $: employeesJobsContributionData = formatSalesContributionLineChartData(
    employeesJobsContribution
  );

  // chart rendering starts below

  $: if (isMounted && revenueByCompany) {
    const data = [];
    for (const companyName in revenueByCompany) {
      data.push(Object.values(revenueByCompany[companyName]));
    }
    revenueByCompanyChart = new Chart(
      document.getElementById("revenueByCompanyChart"),
      {
        type: "doughnut",
        data: {
          labels: Object.keys(revenueByCompany),
          datasets: [
            {
              label: "Issues",
              data: data,
              backgroundColor: ["#270044", "#0361a7", "#fd6001"],
            },
          ],
        },
        options: {
          scales: {
            yAxes: [
              {
                gridLines: {
                  color: "rgba(136, 136, 136, 0.25)",
                },
              },
            ],
            xAxes: [
              {
                gridLines: {
                  color: "rgba(136, 136, 136, 0.25)",
                },
              },
            ],
          },
          legend: {
            display: false,
          },
        },
      }
    );
  }

  $: if (isMounted && monthlyRevenueDetails) {
    monthlyRevenueDetailsChart = new Chart(
      document.getElementById("monthlyRevenueChart"),
      {
        type: "line",
        data: {
          labels: monthlyRevenueDetails.label,
          datasets: [
            {
              label: "Revenue Posted",
              data: monthlyRevenueDetails.data.revenue,
              borderColor: "#039be6",
              backgroundColor: "rgba(20, 174, 250, 0.2)",
            },
            {
              label: "Actual Collection",
              data: monthlyRevenueDetails.data.pending,
              borderColor: "#f05e23",
              backgroundColor: "rgba(247, 90, 64, 0.4)",
            },
          ],
        },
        options: {
          scales: {
            yAxes: [
              {
                ticks: {
                  beginAtZero: true,
                  fontColor: $appTheme == "dark" ? "white" : "grey",
                },
                gridLines: {
                  color: "rgba(136, 136, 136, 0.25)",
                },
              },
            ],
            xAxes: [
              {
                ticks: {
                  fontColor: $appTheme == "dark" ? "white" : "grey",
                },
                gridLines: {
                  color: "rgba(136, 136, 136, 0.25)",
                },
              },
            ],
          },
          legend: {
            labels: {
              fontColor: $appTheme == "dark" ? "white" : "grey",
            },
          },
        },
      }
    );
  }

  $: if (isMounted && topClients) {
    const getFirstName = (str) => str.split(" ").shift();

    topClientsChart = new Chart(document.getElementById("topClientsChart"), {
      type: "bar",
      data: {
        labels: topClients.label.map(getFirstName),
        datasets: [
          {
            label: "Stats",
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
                fontColor: $appTheme == "dark" ? "white" : "grey",
              },
              gridLines: {
                color: "rgba(136, 136, 136, 0.25)",
              },
            },
          ],
          xAxes: [
            {
              ticks: {
                fontColor: $appTheme == "dark" ? "white" : "grey",
              },
              gridLines: {
                color: "rgba(136, 136, 136, 0.25)",
              },
            },
          ],
        },
        legend: {
          labels: {
            fontColor: $appTheme == "dark" ? "white" : "grey",
          },
        },
      },
    });
  }

  $: if (isMounted && vendorAverage) {
    const getFirstName = (str) => str.split(" ").shift();

    new Chart(document.getElementById("vendorAverageChart"), {
      type: "bar",
      data: {
        labels: vendorAverage.label.map(getFirstName),
        datasets: [
          {
            label: "Design Count",
            data: vendorAverage.data,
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
                fontColor: $appTheme == "dark" ? "white" : "grey",
              },
              gridLines: {
                color: "rgba(136, 136, 136, 0.25)",
              },
            },
          ],
          xAxes: [
            {
              ticks: {
                fontColor: $appTheme == "dark" ? "white" : "grey",
              },
              gridLines: {
                color: "rgba(136, 136, 136, 0.25)",
              },
            },
          ],
        },
        legend: {
          labels: {
            fontColor: $appTheme == "dark" ? "white" : "grey",
          },
        },
      },
    });
  }

  $: if (isMounted && employeesJobsContributionThisMonth) {
    employeesJobsContributionThisMonthChart = new Chart(
      document.getElementById("employeeContributionThisMonthChart"),
      {
        type: "horizontalBar",
        data: {
          labels: employeesJobsContributionThisMonth.label,
          datasets: [
            {
              label: "Stats",
              data: employeesJobsContributionThisMonth.data,
              backgroundColor: [
                "rgba(247, 92, 82, 0.5)",
                "rgba(26, 181, 24, 0.5)",
                "rgba(255, 105, 180, 0.5)",
                "rgba(65, 105, 225, 0.5)",
                "rgba(62, 202, 232, 0.5)",
                "rgba(255, 159, 64, 0.5)",
              ],
              borderColor: [
                "red",
                "green",
                "hotpink",
                "royalblue",
                "azure",
                "rgba(255, 159, 64, 1)",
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
                  fontColor: $appTheme == "dark" ? "white" : "grey",
                  beginAtZero: true,
                },
                gridLines: {
                  color: "rgba(136, 136, 136, 0.25)",
                },
              },
            ],
            xAxes: [
              {
                ticks: {
                  fontColor: $appTheme == "dark" ? "white" : "grey",
                },
                gridLines: {
                  color: "rgba(136, 136, 136, 0.25)",
                },
              },
            ],
          },
          legend: {
            labels: {
              fontColor: $appTheme == "dark" ? "white" : "grey",
            },
          },
        },
      }
    );
  }

  $: if (isMounted && employeesJobsContributionData) {
    let datasets = [];

    let backgroundColor = [
        "rgba(247, 92, 82, 0.5)",
        "rgba(169, 169, 169, 0.5)",
        "rgba(255, 105, 180, 0.5)",
        "rgba(65, 105, 225, 0.5)",
        "rgba(26, 181, 24, 0.5)",
        "rgba(62, 202, 232, 0.5)",
        "rgba(169, 169, 169, 0.5)",
        "rgba(255, 159, 64, 0.5)",
      ],
      borderColor = [
        "red",
        "rgba(128, 128, 128, 0.5)",
        "hotpink",
        "royalblue",
        "green",
        "azure",
        "rgba(128, 128, 128, 0.5)",
        "rgba(255, 159, 64, 1)",
      ];

    let i = 0;

    for (const key in employeesJobsContributionData.data) {
      const element = employeesJobsContributionData.data[key];

      let dataObject = {
        label: key,
        data: element,
        backgroundColor: backgroundColor[i],
        borderColor: borderColor[i],
        fill: false,
      };
      datasets.push(dataObject);
      i++;
    }

    employeeContributionChart = new Chart(
      document.getElementById("employeeContributionChart"),
      {
        type: "line",
        data: {
          labels: employeesJobsContributionData.label,
          datasets: datasets,
        },
        options: {
          scales: {
            yAxes: [
              {
                ticks: {
                  fontColor: $appTheme == "dark" ? "white" : "grey",
                },
                gridLines: {
                  color: "rgba(136, 136, 136, 0.25)",
                },
              },
            ],
            xAxes: [
              {
                ticks: {
                  fontColor: $appTheme == "dark" ? "white" : "grey",
                },
                gridLines: {
                  color: "rgba(136, 136, 136, 0.25)",
                },
              },
            ],
          },
          legend: {
            labels: {
              fontColor: $appTheme == "dark" ? "white" : "grey",
            },
          },
        },
      }
    );
  }
</script>

<svelte:head>
  <title>Revenue + Stats</title>
</svelte:head>

{#await fetchLastWeekCompare && fetchAvgWeeklyJobs && fetchAvgJobPrice && fetchClientsStatusInfo && fetchEmployeesJobContribution && fetchRevenueByCompany && fetchMonthlyRevenueDetails && fetchVendors && fetchVendorAverage}
  <Spinner />
{/await}

<!--Container-->
<div class="container w-full mx-auto pt-10">
  <div class="w-full px-4 md:px-0 mb-16 text-gray-800 leading-normal">
    {#if !isNaN(lastWeekCompare)}
      <p class="text-center mb-10 dark:text-truegray-50">
        We received
        <span
          class:text-green-500="{lastWeekCompare >= 0}"
          class:text-red-500="{lastWeekCompare < 0}">
          {Math.abs(lastWeekCompare)}
          {lastWeekCompare >= 0 ? "more" : "less"}
        </span>
        designs than the previous week.
      </p>
    {:else}
      <p class="text-center dark:text-truegray-50 mb-10">
        The current week is being recorded. Check back on Mondays and Fridays.
      </p>
    {/if}
    <div class="flex flex-wrap">
      <div class="w-full md:w-1/2 xl:w-1/3 p-3">
        <!--Metric Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue p-2">
          <div class="flex flex-row items-center">
            <div class="flex-shrink pr-4">
              <img
                class="block h-16 w-16"
                src="/img/icons/{$appTheme}/job.svg"
                alt="Job logo" />
            </div>
            <div class="flex-1 text-center md:text-center">
              <h5 class="font-medium leading-tight text-gray-500 uppercase">
                Avg. jobs in a week
              </h5>
              <h3 class="font-semibold text-2xl dark:text-white">
                {avgWeeklyJobs}
                <span
                  class:text-green-500="{avgWeeklyJobs - olderAvgWeeklyJobs >=
                    0}"
                  class:text-red-500="{avgWeeklyJobs - olderAvgWeeklyJobs < 0}">
                  {avgWeeklyJobs - olderAvgWeeklyJobs >= 0 ? "▲" : "▼"}
                </span>
              </h3>
            </div>
          </div>
        </div>
        <!--/Metric Card-->
      </div>
      <div class="w-full md:w-1/2 xl:w-1/3 p-3">
        <!--Metric Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue p-2">
          <div class="flex flex-row items-center">
            <div class="flex-shrink pr-4">
              <img
                class="block h-16 w-16"
                src="/img/icons/{$appTheme}/money-flow.svg"
                alt="Avg price of a job" />
            </div>
            <div class="flex-1 text-center md:text-center">
              <h5 class="font-medium leading-tight text-gray-500 uppercase">
                Avg. price of a job
              </h5>
              <h3 class="font-semibold text-2xl dark:text-white">
                ${avgJobPrice}
                <span
                  class:text-green-500="{avgJobPrice - olderAvgJobPrice >= 0}"
                  class:text-red-500="{avgJobPrice - olderAvgJobPrice < 0}">
                  {avgJobPrice - olderAvgJobPrice >= 0 ? "▲" : "▼"}
                </span>
              </h3>
            </div>
          </div>
        </div>
        <!--/Metric Card-->
      </div>
      <div class="w-full md:w-1/2 xl:w-1/3 p-3">
        <!--Metric Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue p-2 h-20 overflow-auto
          fixed-size-card">
          <div class="flex flex-row items-center">
            <div class="flex-shrink pr-4">
              <img
                class="block h-16 w-16"
                src="/img/icons/{$appTheme}/winner.svg"
                alt="Jobs weekly" />
            </div>
            <div class="flex-1 text-center md:text-center">
              <h5 class="font-medium leading-tight text-gray-500 uppercase">
                Rep with most new clients
              </h5>
              {#if repWithMostNewClients}
                <h3 class="font-semibold text-2xl dark:text-white">
                  {#each repWithMostNewClients as rep}
                    {rep.label}:
                    <span class="text-green-500">
                      {rep.count}
                    </span>
                    <br />
                  {/each}
                </h3>
              {/if}
            </div>
          </div>
        </div>
        <!--/Metric Card-->
      </div>
    </div>

    <!--Divider-->
    <hr class="border-b-2 border-gray-400 dark:border-truegray-700 my-8 mx-4" />

    <div class="grid place-items-center">
      <Switch
        id="salesContributionSwitch"
        text="Currently showing revenue amount"
        offText="Currently showing design count"
        useAlternateColors="{true}"
        bind:checked="{salesContributionMode}" />
    </div>

    <div class="flex flex-row flex-wrap flex-grow mt-2">
      <div class="w-full md:w-1/3 p-2">
        <!--Graph Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase flex justify-between">
            <h5 class="uppercase text-gray-600">
              Current Month Sales Performance
            </h5>
            {salesContributionModeEnum[salesContributionMode] == "count"
              ? "🔢"
              : "💲"}
          </div>
          <div class="p-1">
            <canvas
              id="employeeContributionThisMonthChart"
              class="chartjs"
              width="undefined"
              height="undefined"></canvas>
          </div>
        </div>
        <!--/Graph Card-->

        <!--Graph Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue mt-5">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">Revenue By Company</h5>
          </div>
          <div class="p-1">
            <canvas
              id="revenueByCompanyChart"
              class="chartjs"
              width="undefined"
              height="116px"></canvas>
          </div>
        </div>
      </div>

      <div class="w-full md:w-2/3 p-2">
        <!--Graph Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase flex justify-between">
            <h5 class="uppercase text-gray-600">
              Sales Contribution throughout the year
            </h5>
            {salesContributionModeEnum[salesContributionMode] == "count"
              ? "🔢"
              : "💲"}
          </div>
          <div class="p-5">
            <canvas
              id="employeeContributionChart"
              class="chartjs"
              width="undefined"
              height="undefined"></canvas>
          </div>
        </div>
        <!--/Graph Card-->
      </div>

      <div class="w-full p-2">
        <!--Graph Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase flex justify-between">
            <h5 class="uppercase text-gray-600">
              Monthly Revenue/Pending Chart
            </h5>

            {#if monthlyRevenueDetails}
              <p>
                <span class="dark:text-green-400 text-green-800">
                  {(
                    ([...monthlyRevenueDetails.data.pending].pop() * 100) /
                    [...monthlyRevenueDetails.data.revenue].pop()
                  ).toFixed(2)}%
                </span> collection done
              </p>
            {/if}
          </div>
          <div class="p-5">
            <canvas
              id="monthlyRevenueChart"
              class="chartjs"
              width="undefined"
              height="100px"></canvas>
          </div>
        </div>
        <!--/Graph Card-->
      </div>

      <div class="w-full md:w-1/3 xl:w-1/3 p-3">
        <!--Graph Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase flex justify-between">
            <h5 class="uppercase text-gray-600">Top Clients This Month</h5>
            {salesContributionModeEnum[salesContributionMode] == "count"
              ? "🔢"
              : "💲"}
          </div>
          <div class="p-1">
            <canvas
              id="topClientsChart"
              class="chartjs"
              width="undefined"
              height="undefined"></canvas>
          </div>
        </div>
        <!--/Graph Card-->
      </div>

      <div class="w-full md:w-1/3 xl:w-1/3 p-3">
        <!--Graph Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">Vendors Averages</h5>
          </div>
          <div class="p-1">
            <canvas
              id="vendorAverageChart"
              class="chartjs"
              width="undefined"
              height="undefined"></canvas>
          </div>
        </div>
        <!--/Graph Card-->
      </div>

      <div class="w-full md:w-1/3 xl:w-1/3 p-3">
        <!--Template Card-->
        <div
          class="bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue h-60 overflow-auto fixed-size-card">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">Design Count Summary</h5>
          </div>
          <div class="p-1">
            {#if vendorsData}
              <div class="w-full md:w-3/4 p-2 mb-6 md:mb-0">
                <Select
                  items="{vendorsData}"
                  bind:selectedItemId="{vendorIdForSummary}"
                  placeholder="Select vendor" />
              </div>
            {/if}
            <div class="w-full md:w-3/4 px-2 pb-3 mb-6 md:mb-0">
              <Select
                items="{monthsData}"
                bind:selectedItemId="{monthAgoForSummary}"
                placeholder="Select month(s) ago" />
            </div>
            {#if vendorSummary}
              <p class="px-2">
                <span class="font-semibold dark:text-truegray-50">Vendor:</span>
                <span class="dark:text-truegray-50">{vendorSummary.name}</span>
                <br /><span class="font-semibold dark:text-truegray-50"
                  >Simple/Avg:</span>
                <span class="text-green-500">{vendorSummary.leftchests}</span>
                <br /><span class="font-semibold dark:text-truegray-50"
                  >Complicated/Fullback:</span>
                <span class="text-green-500">{vendorSummary.fullbacks} </span>
              </p>
            {/if}
            <p class="px-2">
              <span class="font-semibold dark:text-truegray-50"
                >Working days during this period:</span>
              <span class="text-green-500">{workingDays}</span>
            </p>
          </div>
        </div>
        <!--/Template Card-->
      </div>
    </div>

    <div class="flex content-center flex-wrap">
      <div class="w-1/3 p-2 h-20">
        <div
          class="bg-white h-64 overflow-auto
          fixed-size-card dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">New/Returning Clients 🎉</h5>
          </div>
          <div class="px-2">
            {#if newClients}
              {#each Object.keys(newClients) as employee}
                <li
                  class="text-left list-none text-lg dark:text-white py-2 font-semibold">
                  {employee}
                  <ul>
                    {#each newClients[employee] as client}
                      <li
                        class="list-disc flex flex-wrap text-base font-normal">
                        <p class="text-left w-3/4">
                          <span class="text-xs text-green-500">⬤</span>
                          {client.name}
                        </p>
                        <p class="text-right w-1/4">{client.value}</p>
                      </li>
                    {/each}
                  </ul>
                </li>
              {/each}
            {:else}
              <p class="p-2">No new clients this month</p>
            {/if}
          </div>
        </div>
      </div>
      <div class="w-1/3 p-2">
        <div
          class="bg-white h-64 overflow-auto
          fixed-size-card dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">Clients Taking Off ❌</h5>
          </div>
          <div class="px-2">
            {#if departedClients}
              {#each Object.keys(departedClients) as employee}
                <li
                  class="text-left list-none text-lg dark:text-white py-2 font-semibold">
                  {employee}
                  <ul>
                    {#each departedClients[employee] as client}
                      <li
                        class="list-disc flex flex-wrap text-base font-normal">
                        <p class="text-left w-3/4">
                          <span class="text-xs text-red-500">⬤</span>
                          {client.name}
                        </p>
                        <p class="text-right w-1/4">{client.value}</p>
                      </li>
                    {/each}
                  </ul>
                </li>
              {/each}
            {:else}
              <p class="p-2">No clients leaving this month</p>
            {/if}
          </div>
        </div>
      </div>
      <div class="w-1/3 p-2">
        <div
          class="bg-white h-64 overflow-auto
          fixed-size-card dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">
              Clients w/ slower business ⚠
            </h5>
          </div>
          <div class="px-2">
            {#if slowerClients}
              {#each Object.keys(slowerClients) as employee}
                <li
                  class="text-left list-none text-lg dark:text-white py-2 font-semibold">
                  {employee}
                  <ul>
                    {#each slowerClients[employee] as client}
                      <li
                        class="list-disc flex flex-wrap text-base font-normal">
                        <p class="text-left w-3/4">
                          <span class="text-xs text-orange-500">⬤</span>
                          {client.name}
                        </p>
                        <p class="text-right w-1/4">{client.value}</p>
                      </li>
                    {/each}
                  </ul>
                </li>
              {/each}
            {:else}
              <p class="p-2">No clients with slower business</p>
            {/if}
          </div>
        </div>
      </div>
      <div class="w-1/3 p-2">
        <div
          class="bg-white h-64 overflow-auto
          fixed-size-card dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md
              leading-tight text-gray-500 uppercase">
            <h5 class="uppercase text-gray-600">One-time Clients 👎</h5>
          </div>
          <div class="px-2">
            {#if oneTimeClients}
              {#each Object.keys(oneTimeClients) as employee}
                <li
                  class="text-left list-none text-lg dark:text-white py-2 font-semibold">
                  {employee}
                  <ul>
                    {#each oneTimeClients[employee] as client}
                      <li
                        class="list-disc flex flex-wrap text-base font-normal">
                        <p class="text-left w-3/4">
                          <span class="text-xs text-purple-500">⬤</span>
                          {client.name}
                        </p>
                      </li>
                    {/each}
                  </ul>
                </li>
              {/each}
            {:else}
              <p class="p-2">No one-time clients within one year! Woohoo 🎉</p>
            {/if}
          </div>
        </div>
      </div>
    </div>

    <!--/ Console Content-->
  </div>
</div>

<!--/container-->
<style>
  .fixed-size-card {
    overflow: scroll;
    overflow-x: hidden;
  }

  ::-webkit-scrollbar {
    width: 0px;
    /* remove scrollbar space */
    background: transparent;
    /* optional: just make scrollbar invisible */
  }
</style>
