<script>
  import { onMount, onDestroy } from 'svelte';
  import { getData } from '../services/fetchData.js';
  import { submitData } from '../services/postData.js';
  import Datatable from '../components/datatable/DataTable.svelte';
  import columns from '../components/datatable/column-data/employee-pending.js';
  import Spinner from '../components/Spinner.svelte';
  import Uploader from '../components/ChunkedUploader.svelte';
  import Payslip from '../templates/payslip.svelte';
  import Chart from 'chart.js/auto';
  import { appTheme } from '../stores/index';
  import GoalForm from '../components/forms/GoalForm.svelte';
  import {
    getOrdersTableStatusColumnIcons,
    getApprovalStatusColumnIcons,
  } from '../helpers/functions.js';

  const thresholdCallMinutesPerDay = 27;
  let callMinuteGoals = 0;

  $: if (workingDays)
    callMinuteGoals = Math.round(thresholdCallMinutesPerDay * workingDays);

  let isMounted = false;

  let fetchTopClientsLastWeek,
    fetchDesignCountPerWeek,
    fetchOrdersData,
    fetchGoalsData,
    fetchSuggestedGoalsData,
    fetchTotalRevenue,
    fetchCallsAggregate,
    fetchPayslipClientRevenue;
  let topClients;
  let workingDays;
  let callsAggregate;
  let callsPerDay;
  let designCountPerWeek;
  let ordersData;
  let goalsData;
  let payslipClientsRevenue;
  let payslipGoalsIncentive;
  let basicPay;
  let uploadedFileNames = [];
  let designCountDiff = 0;
  let clientCountDiff = 0;
  let designCountGoal = 0;
  let clientCountGoal = 0;
  let designCountPercentage = 0;
  let clientCountPercentage = 0;
  let invoiceThreshold = 0;
  let totalClientsRevenueOfEmployee = 0;
  let suggestedGoalsData;
  let showGoalsForm = false;
  let suggestedDesignCount = 0,
    suggestedClientCount = 0,
    designCount,
    clientCount,
    reward,
    goalsFormErrorMsg;
  let goalFormTitle;
  let isFormInvalid;

  let postBody;

  let callsChart;

  $: if (uploadedFileNames.length > 0) {
    fetchCallsHistoryData();
    uploadedFileNames = [];
  }

  const fetchCallsHistoryData = async () => {
    fetchCallsAggregate = getData(
      'https://test.dev/statistics/callsHistoryAggregate'
    );

    [fetchCallsAggregate] = await Promise.all([fetchCallsAggregate]);

    if (callsChart) callsChart.destroy();

    callsAggregate = await fetchCallsAggregate.json();
    callsPerDay = callsAggregate.chartData;
  };

  const fetchPendingEmployeeOrders = async () => {
    fetchOrdersData = getData('https://test.dev/order/employeePendingRead');

    [fetchOrdersData] = await Promise.all([fetchOrdersData]);

    ordersData = await fetchOrdersData.json();
  };

  const fetchData = async () => {
    fetchTopClientsLastWeek = getData(
      'https://test.dev/statistics/topClientsOfEmployee'
    );
    fetchDesignCountPerWeek = getData(
      'https://test.dev/statistics/designCountOfEmployee'
    );
    fetchGoalsData = getData('https://test.dev/goal/read');
    fetchTotalRevenue = getData(
      'https://test.dev/statistics/revenueAmountOfEmployee'
    );
    let fetchWorkingDays = getData(`https://test.dev/statistics/workingDays/1`);
    fetchPayslipClientRevenue = getData('https://test.dev/payroll/read');

    [
      fetchDesignCountPerWeek,
      fetchTopClientsLastWeek,
      fetchGoalsData,
      fetchTotalRevenue,
      fetchPayslipClientRevenue,
      fetchWorkingDays,
    ] = await Promise.all([
      fetchDesignCountPerWeek,
      fetchTopClientsLastWeek,
      fetchGoalsData,
      fetchTotalRevenue,
      fetchPayslipClientRevenue,
      fetchWorkingDays,
    ]);

    let payslipEmployeeData;

    topClients = await fetchTopClientsLastWeek.json();
    designCountPerWeek = await fetchDesignCountPerWeek.json();
    totalClientsRevenueOfEmployee = await fetchTotalRevenue.json();

    if (!fetchGoalsData.ok && fetchGoalsData.status == 404) {
      getGoal();
    } else {
      goalsData = await fetchGoalsData.json();
      if (goalsData) {
        designCountDiff = goalsData.designcountDiff;
        clientCountDiff = goalsData.clientcountDiff;
        designCountGoal = goalsData.designcountGoal;
        clientCountGoal = goalsData.clientcountGoal;
        designCountPercentage = goalsData.designcountPercentage;
        clientCountPercentage = goalsData.clientcountPercentage;
        invoiceThreshold = goalsData.invoicethreshold;
      }
    }

    payslipEmployeeData = await fetchPayslipClientRevenue.json();
    workingDays = await fetchWorkingDays.json();

    if (payslipEmployeeData) {
      payslipClientsRevenue = payslipEmployeeData.invoiceRevenue;
      payslipGoalsIncentive = payslipEmployeeData.incentives;
      basicPay = payslipEmployeeData.basicPay;
    }
  };

  const getGoal = async () => {
    fetchSuggestedGoalsData = await getData(
      'https://test.dev/goal/createOrUpdate'
    );
    showGoalsForm = true;
    suggestedGoalsData = await fetchSuggestedGoalsData.json();
    if (fetchSuggestedGoalsData.status == 406) {
      goalsFormErrorMsg =
        'Goals can only be set up until the 10th of each month.';
    } else if (suggestedGoalsData) {
      if (suggestedGoalsData['action'] == 'Create') {
        suggestedDesignCount = suggestedGoalsData.designcount;
        suggestedClientCount = suggestedGoalsData.clientcount;
      } else {
        designCount = suggestedGoalsData.designcount;
        clientCount = suggestedGoalsData.clientcount;
      }
      goalFormTitle = `${suggestedGoalsData.action} Goals`;
      reward = suggestedGoalsData.reward;
    }
  };

  const submitGoal = async () => {
    const postUrl =
      suggestedGoalsData['action'] == 'Create'
        ? 'https://test.dev/goal/create'
        : 'https://test.dev/goal/update';
    const response = await submitData(postUrl, {
      designcount: designCount,
      clientcount: clientCount,
      reward: suggestedGoalsData.reward,
      id: suggestedGoalsData?.id,
    });
    console.log(response.ok);
    if (response.ok) getGoal();
  };

  const handleRowClick = (e) => {
    let elementName = e.detail.target.name;
    if (!elementName) {
      elementName = e.detail.target.getAttribute('name');
    }
    const status = e.detail.target.innerHTML;
    switch (elementName) {
      case 'statusChangeBtn':
        if (
          ['Approval Pending', 'Revision Approval', 'Approved'].includes(status)
        ) {
          let postURL = 'https://test.dev/order/toggleApproval';
          (async () => {
            const response = await submitData(postURL, {
              id: e.detail.row.designid,
              currentStatus: status,
            });
            if (response.ok) {
              fetchPendingEmployeeOrders();
            }
          })();
        }
        break;

      case 'orderNotesBtn':
        if (
          String(
            e.detail.target.parentNode.getAttribute('disabled')
          ).toLowerCase() == 'true'
        )
          return false;

        const notes = prompt(
          'Please add/edit notes to send with order email to client',
          e.detail.row.notes
        );
        if (notes) {
          let postURL = 'https://test.dev/order/handleOrderNotes';
          (async () => {
            const response = await submitData(postURL, {
              id: e.detail.row.designid,
              notes: notes,
            });
            if (response.ok) {
              fetchPendingEmployeeOrders();
            }
          })();
        }
        break;

      default:
        break;
    }
  };

  onMount(async () => {
    isMounted = true;
    fetchPendingEmployeeOrders();
    await fetchData();

    fetchCallsHistoryData();
  });

  onDestroy(() => {
    isMounted = false;
  });

  $: if (isMounted && topClients) {
    new Chart(document.getElementById('topClientsLastWeek'), {
      type: 'bar',
      data: {
        labels: topClients.label,
        datasets: [
          {
            label: 'Design Count',
            data: topClients.data,
            backgroundColor: 'rgba(255, 219, 85, 0.9)',
            borderColor: 'yellow',
            borderWidth: 2,
          },
        ],
      },
      options: {
        scales: {
          yAxis: {
            ticks: {
              color: $appTheme == 'dark' ? 'Gainsboro' : 'grey',
            },
            gridLines: {
              color: 'rgba(136, 136, 136, 0.5)',
            },
          },
          xAxis: {
            ticks: {
              color: $appTheme == 'dark' ? 'Gainsboro' : 'grey',
            },
            gridLines: {
              color: 'rgba(136, 136, 136, 0.5)',
            },
          },
        },
        legend: {
          labels: {
            fontColor: $appTheme == 'dark' ? 'white' : 'grey',
          },
        },
      },
    });
  }

  $: if (isMounted && callsAggregate && callsAggregate.length > 0) {
    const chartCtx = document
      .getElementById('callsHistoryAggregate')
      .getContext('2d');
    const skypeGradient = chartCtx.createLinearGradient(0, 0, 0, 600);
    skypeGradient.addColorStop(0, 'deepskyblue');
    skypeGradient.addColorStop(1, 'skyblue');

    const borderGradient = chartCtx.createLinearGradient(0, 0, 0, 600);
    borderGradient.addColorStop(0, 'skyblue');
    borderGradient.addColorStop(1, 'deepskyblue');

    const invalidCallsGradient = chartCtx.createLinearGradient(0, 0, 0, 600);
    invalidCallsGradient.addColorStop(0, 'azure');
    invalidCallsGradient.addColorStop(1, 'crimson');

    const invalidBorderGradient = chartCtx.createLinearGradient(0, 0, 0, 600);
    invalidBorderGradient.addColorStop(0, 'crimson');
    invalidBorderGradient.addColorStop(1, 'azure');

    callsChart = new Chart(document.getElementById('callsHistoryAggregate'), {
      type: 'bar',
      data: {
        labels: callsPerDay?.label,
        datasets: [
          {
            label: 'Number of invalid calls per day',
            data: callsPerDay?.invalidData,
            backgroundColor: invalidCallsGradient,
            borderColor: invalidBorderGradient,
            borderWidth: 1,
          },
          {
            label: 'Number of valid calls per day',
            data: callsPerDay?.validData,
            backgroundColor: skypeGradient,
            borderColor: borderGradient,
            borderWidth: 1,
          },
        ],
      },
      options: {
        scales: {
          yAxis: {
            ticks: {
              color: $appTheme == 'dark' ? 'Gainsboro' : 'grey',
            },
            gridLines: {
              color: 'rgba(136, 136, 136, 0.5)',
            },
            stacked: true,
          },
          xAxis: {
            ticks: {
              color: $appTheme == 'dark' ? 'Gainsboro' : 'grey',
            },
            gridLines: {
              color: 'rgba(136, 136, 136, 0.5)',
            },
            stacked: true,
          },
        },
        legend: {
          labels: {
            fontColor: $appTheme == 'dark' ? 'white' : 'grey',
          },
        },
      },
    });
  }

  $: if (isMounted && designCountPerWeek) {
    new Chart(document.getElementById('designCount'), {
      type: 'bar',
      data: {
        labels: designCountPerWeek.label,
        datasets: [
          {
            label: 'Design Count',
            data: designCountPerWeek.data,
            backgroundColor: 'rgba(153, 244, 161, 0.9)',
            borderColor: 'green',
            borderWidth: 2,
          },
        ],
      },
      options: {
        scales: {
          yAxis: {
            ticks: {
              color: $appTheme == 'dark' ? 'Gainsboro' : 'grey',
            },
            gridLines: {
              color: 'rgba(136, 136, 136, 0.5)',
            },
          },
          xAxis: {
            ticks: {
              color: $appTheme == 'dark' ? 'Gainsboro' : 'grey',
            },
            gridLines: {
              color: 'rgba(136, 136, 136, 0.5)',
            },
          },
        },
        legend: {
          labels: {
            fontColor: $appTheme == 'dark' ? 'white' : 'grey',
          },
        },
      },
    });
  }
</script>

<svelte:head>
  <title>Dashboard</title>
</svelte:head>

{#await fetchDesignCountPerWeek && fetchOrdersData && fetchTopClientsLastWeek && goalsData}
  <Spinner />
{/await}

<div class="w-full flex flex-col">
  <div class="w-full border-t dark:border-truegray-700 flex flex-col">
    <main class="w-full flex-grow p-6 container mx-auto px-4 sm:px-8">
      <h2 class="text-2xl dark:text-white font-semibold leading-tight">
        Dashboard
      </h2>
      <div class="flex">
        <p class="mx-auto text-base dark:text-truegray-50">
          Total revenue from all clients this month: <span
            class="text-green-500 text-lg font-medium"
            >${totalClientsRevenueOfEmployee}</span>
        </p>
      </div>
      <div class="flex flex-wrap mt-6">
        <div
          class="w-5/12 mx-auto bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md leading-tight text-gray-500 uppercase flex justify-between">
            <h5 class="uppercase text-gray-600">Top Clients Last Week</h5>
          </div>
          <div class="p-6 bg-white dark:bg-truegray-900">
            <canvas id="topClientsLastWeek"></canvas>
          </div>
        </div>
        <div
          class="w-5/12 mx-auto bg-white dark:bg-truegray-900 rounded-md shadow dark:shadow-blue">
          <div
            class="px-5 py-3 border-b-2 border-gray-200 dark:border-truegray-700 bg-gray-100 dark:bg-truegray-800 font-medium rounded-md leading-tight text-gray-500 uppercase flex justify-between">
            <h5 class="uppercase text-gray-600">Design Count Each Week</h5>
          </div>
          <div class="p-6 bg-white dark:bg-truegray-900">
            <canvas id="designCount"></canvas>
          </div>
        </div>
      </div>

      {#if !showGoalsForm}
        <div class="flex space-x-4 ... mt-4">
          <div class="flex-1 ...">
            <h3
              class="text-xl dark:text-truegray-50 font-semibold leading-tight">
              Designs Goal
            </h3>
            {#if designCountPercentage < 100}
              <p class="text-base dark:text-truegray-50">
                You received <span class="text-green-500 text-lg font-medium"
                  >{designCountDiff}/{designCountGoal}</span> designs to complete
                your goal
              </p>
            {:else}
              <p class="text-base dark:text-truegray-50">
                You <span class="text-green-500 text-lg font-medium"
                  >completed</span> your goal. Congratulations! 🎉
              </p>
            {/if}
            <div class="h-3 relative max-w-xl rounded-full overflow-hidden">
              <div
                class="w-full h-full bg-gray-200 dark:bg-truegray-800 absolute">
              </div>
              <div
                id="bar"
                class="h-full bg-green-500 relative rounded-full"
                class:shim="{designCountPercentage < 100}"
                style="width: {designCountPercentage}%; transition: width 1s;">
              </div>
            </div>
          </div>
          <div class="flex-1 ...">
            <h3
              class="text-xl dark:text-truegray-50 font-semibold leading-tight">
              Clients Goal
            </h3>
            {#if clientCountPercentage < 100}
              <p class="text-base dark:text-truegray-50">
                You got <span class="text-green-500 text-lg font-medium"
                  >{clientCountDiff}/{clientCountGoal}</span>
                new clients each with
                <span class="text-green-500 text-lg font-medium"
                  >${invoiceThreshold}</span> or more to complete your goal
              </p>
            {:else}
              <p class="text-base dark:text-truegray-50">
                You <span class="text-green-500 text-lg font-medium"
                  >completed</span> your goal. Congratulations! 🎉
              </p>
            {/if}
            <div class="h-3 relative max-w-xl rounded-full overflow-hidden">
              <div
                class="w-full h-full bg-gray-200 dark:bg-truegray-800 absolute">
              </div>
              <div
                id="bar"
                class="h-full bg-green-500 relative rounded-full"
                class:shim="{clientCountPercentage < 100}"
                style="width: {clientCountPercentage}%; transition: width 1s;">
              </div>
            </div>
          </div>
        </div>
      {:else}
        <GoalForm
          bind:showForm="{showGoalsForm}"
          bind:suggestedDesignCount
          bind:suggestedClientCount
          bind:designCount
          bind:clientCount
          reward="{reward}"
          title="{goalFormTitle}"
          bind:isFormInvalid
          bind:callGoal="{callMinuteGoals}"
          error="{goalsFormErrorMsg}"
          submit="{submitGoal}" />
      {/if}
    </main>
    <div class="w-full">
      <Datatable
        title="Client Pending Designs"
        rows="{ordersData}"
        columns="{columns}"
        process="local"
        exportable="{false}"
        printable="{false}"
        searchable="{false}"
        on:row-click="{handleRowClick}"
        columnToCustomize="status"
        customizedTargetColor="{{
          ...getOrdersTableStatusColumnIcons(),
          ...getApprovalStatusColumnIcons(),
        }}" />
    </div>
    <div class="border-t dark:border-truegray-700 w-96 container"></div>
    <div class="flow-root px-96 py-6">
      <div class="float-left">
        <h2 class="text-2xl dark:text-white font-semibold leading-tight mt-2">
          Calls History Data
        </h2>
      </div>
      <div class="float-right">
        <Uploader
          showSlimView="{true}"
          fileUploadUrl="https://test.dev/goal/uploadCsv"
          bind:uploadedFileNames />
      </div>
    </div>
    <div class="container w-full mx-auto">
      <canvas id="callsHistoryAggregate"></canvas>
      {#if callsAggregate && callsAggregate.length > 0}
        <div class="grid grid-cols-3 gap-4 place-items-center my-4">
          <p class="text-base dark:text-truegray-50">
            Avg. valid calls/day: <span class="text-blue-500 text-lg"
              >{(callsAggregate?.avgCallsPerDay ?? 0).toFixed()}</span>
          </p>
          <p class="text-base dark:text-truegray-50">
            Successful calls percentage: <span class="text-blue-500 text-lg"
              >{(
                (callsAggregate?.validCallCount /
                  (callsAggregate?.validCallCount +
                    callsAggregate?.invalidCallCount)) *
                100
              ).toFixed(2)}%</span>
          </p>
          <p class="text-base dark:text-truegray-50">
            Total minutes: <span class="text-blue-500 text-lg"
              >{callsAggregate?.totalMinutes ?? 0} mins</span>
          </p>
        </div>
      {/if}
      {#if payslipClientsRevenue}
        <Payslip
          clientRevenue="{payslipClientsRevenue}"
          goalIncentive="{payslipGoalsIncentive}"
          basicPay="{basicPay}"
          workingDays="{workingDays}"
          salesData="{payslipClientsRevenue
            .filter((x) => x.isSelected)
            .map((x) => x.invoiceid)}" />
      {/if}
    </div>
  </div>
</div>

<style>
  .shim {
    position: relative;
    overflow: hidden;
  }
  .shim::after {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    transform: translateX(-100%);
    background-image: linear-gradient(
      90deg,
      rgba(233, 233, 233, 1) 0,
      rgba(233, 233, 233, 0.9) 50%,
      rgba(233, 233, 233, 0.8) 100%
    );
    animation: shimmer 2s ease-out infinite;
    content: '';
  }

  @keyframes shimmer {
    100% {
      transform: translateX(0%);
      opacity: 0;
    }
  }
</style>
