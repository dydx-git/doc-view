<script>
  import {pkrFormatter} from '../helpers/functions';
  import {submitData} from '../services/postData';
  import {fly} from 'svelte/transition';
  import Chip from '../components/Chip.svelte';

  export let basicPay;
  export let usdRate;
  export let leaves = 0;
  export let lates = 0;
  export let workingDays;
  export let numOfDaysCalled = 23;

  const thresholdCallMinutesPerDay = 35;
  $: commisionPercent = 5;

  $: thresholdInvoiceAmount = 100;
  $: allowedLeaves = leaves > 2 ? 2 : leaves;

  export let clientRevenue = [{}];
  export let goalIncentive = [{}];
  export let newClientsId = [];
  export let salesData = [];

  export let totalIncentives = 0;
  export let isPayslipSaved = false;
  export let employeeData;

  $: newClients = clientRevenue.filter(rev => newClientsId.includes(+rev.clientid));
  $: nonPayingClients = newClients.filter(rev => rev.amount < thresholdInvoiceAmount);
  $: payingClients = newClients.filter(rev => rev.amount >= thresholdInvoiceAmount);

  let chipMessage;
  let severeError,
    actionSuccess = false;

  export let callMinutes = 0;

  $: callMinutesTarget = thresholdCallMinutesPerDay * numOfDaysCalled;

  $: selectedClientRevenue = clientRevenue
    .filter((revenue) => salesData.includes(revenue?.invoiceid))
    .reduce((sum, record) => +sum + +record?.amount, 0);

  $: subTotal = selectedClientRevenue + incentivesTotal;

  $: incentivesTotal = totalIncentives
    ? +totalIncentives
    : +designGoal + +clientGoal + +goalIncentive.revenue + +callsIncentive + +mentorIncentive;

  $: designGoal = goalIncentive?.goal?.designCountGoal ?? 0;
  $: clientGoal = goalIncentive?.goal?.clientCountGoal ?? 0;
  $: mentorIncentive = goalIncentive?.mentor ?? 0;

  $: payPeriod = clientRevenue.find(
    (client) => !client.isDisabled && client.isSelected
  )?.date;

  $: clientRevenueOnePercent = selectedClientRevenue / commisionPercent;

  $: adjustedBasicPay =
    basicPay -
    (basicPay / workingDays) * (+leaves + parseInt(lates) / 3 - allowedLeaves);

  $: aboveTarget = (callMinutes / callMinutesTarget) - 1;
  $: incentivizedCommission = +aboveTarget + +commisionPercent + payingClients.length + nonPayingClients.length * 0.5;
  $: aboveTargetRevenue = incentivizedCommission * clientRevenueOnePercent
  $: callsIncentive = callMinutes
    ? aboveTargetRevenue - selectedClientRevenue
    : 0;

  const prepareBody = () => {
    return {
      selectedClientPayments: salesData,
      leaves: leaves,
      incentives: incentivesTotal,
      commission: subTotal - incentivesTotal,
      salary: subTotal + adjustedBasicPay,
      callMinutes: callMinutes,
      callMinutesTarget: callMinutesTarget,
    };
  };

  const submit = async () => {
    const response = await submitData(
      'https://test.dev/payroll/write',
      prepareBody()
    );
    if (response.ok) {
      chipMessage = 'Successfully saved payslip';
      actionSuccess = true;
    } else {
      chipMessage = 'Failed to save payslip';
      severeError = true;
    }
  };
</script>

<Chip actionSuccess="{actionSuccess}" severeError="{severeError}"
  >{chipMessage}</Chip>

<div id="printPayslip" out:fly="{{ y: 100, duration: 200 }}">
  <div id="payslip">
    <div id="title">
      Payslip
      {#if !isPayslipSaved}
        <span
          class="inline-block text-blue-600 h-8 w-8 cursor-pointer"
          class:text-green-600="{actionSuccess}"
          on:click="{submit}"
          ><svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="5%"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="feather feather-bell-off mr-2">
            <path
              d="M17.064,4.656l-2.05-2.035C14.936,2.544,14.831,2.5,14.721,2.5H3.854c-0.229,0-0.417,0.188-0.417,0.417v14.167c0,0.229,0.188,0.417,0.417,0.417h12.917c0.229,0,0.416-0.188,0.416-0.417V4.952C17.188,4.84,17.144,4.733,17.064,4.656M6.354,3.333h7.917V10H6.354V3.333z M16.354,16.667H4.271V3.333h1.25v7.083c0,0.229,0.188,0.417,0.417,0.417h8.75c0.229,0,0.416-0.188,0.416-0.417V3.886l1.25,1.239V16.667z M13.402,4.688v3.958c0,0.229-0.186,0.417-0.417,0.417c-0.229,0-0.417-0.188-0.417-0.417V4.688c0-0.229,0.188-0.417,0.417-0.417C13.217,4.271,13.402,4.458,13.402,4.688"
            ></path>
          </svg></span>
      {/if}
    </div>
    <div id="scope">
      <div class="scope-entry">
        <div class="title">PAY RUN</div>
        <div class="value">{payPeriod}</div>
      </div>
      <div class="scope-entry">
        <div class="title">PAY PERIOD</div>
        <div class="value">[01 - 30], {payPeriod}</div>
      </div>
    </div>
    <div class="content">
      <div class="left-panel">
        <div id="employee">
          <div id="name">{employeeData?.name}</div>
          <!-- <div id="email">mary.ann+Regr06@salarium.com</div> -->
        </div>
        <div class="details">
          <div class="entry">
            <div class="label">Employee ID</div>
            <div class="value">Reg-{employeeData.id}</div>
          </div>
          <div class="entry">
            <div class="label">Company Name</div>
            <div class="value">Thread Tapes</div>
          </div>
          <div class="entry">
            <div class="label">Department</div>
            <div class="value">Sales</div>
          </div>
          <div class="entry">
            <div class="label">Payroll Cycle</div>
            <div class="value">Monthly</div>
          </div>
          <div class="entry">
            <div class="label">Exchange Rate</div>
            <div class="value">Rs. {usdRate}</div>
          </div>
          <div class="entry">
            <div class="label">Incentivized Commission</div>
            <div class="value">{(incentivizedCommission - commisionPercent).toFixed(2)}%</div>
          </div>
          <div class="">
            <div class="text-center font-mono">[auto-generated]</div>
          </div>
        </div>
        <div class="gross">
          <div class="title">Gross Income</div>
          <div class="entry">
            <div class="text-left font-mono loading text-sm">
              [accumulating]
            </div>
          </div>
        </div>
        <div class="ytd">
          <div class="title">Year To Date Figures</div>
          <div class="entry">
            <div class="label">Gross Income</div>
            <div class="value font-mono text-sm">[unavailable]</div>
          </div>
          <div class="entry">
            <div class="label">Incentives</div>
            <div class="value font-mono text-sm">[unavailable]</div>
          </div>
          <div class="entry">
            <div class="label">Commission</div>
            <div class="value font-mono text-sm">[unavailable]</div>
          </div>
          <div class="entry">
            <div class="label">Deduction</div>
            <div class="value font-mono text-sm">[unavailable]</div>
          </div>
        </div>
      </div>
      <div class="right-panel">
        <div class="details">
          <div class="basic-pay">
            <div class="entry">
              <div class="label">Basic Pay</div>
              <div class="detail -ml-16" style="width: 480px">
                <label
                  >( <input
                    type="text"
                    class="border border-truegray-600 rounded-md py-1 px-1 w-1/12 shadow-sm focus:outline-none focus:border-sky-500 focus:ring-sky-500 focus:ring-1 sm:text-sm"
                    bind:value="{leaves}" />
                  /
                  <input
                    type="text"
                    class="border border-truegray-600 rounded-md py-1 px-1 w-1/12 shadow-sm focus:outline-none focus:border-sky-500 focus:ring-sky-500 focus:ring-1 sm:text-sm"
                    bind:value="{allowedLeaves}"
                    max="21" />
                  allowed leaves with
                  <input
                    type="text"
                    class="border border-truegray-600 rounded-md py-1 px-1 w-1/12 shadow-sm focus:outline-none focus:border-sky-500 focus:ring-sky-500 focus:ring-1 sm:text-sm"
                    bind:value="{lates}"
                    max="21" />
                  lates in {workingDays} working days)</label>
              </div>
              <div class="rate">{pkrFormatter().format(basicPay)}/Month</div>
              <div class="amount">
                {pkrFormatter().format(adjustedBasicPay)}
              </div>
            </div>
          </div>
          <div class="salary">
            <div class="entry">
              <div class="label">Commission</div>
              <div class="detail"></div>
              <div class="rate"></div>
              <div class="amount"></div>
            </div>
            {#each clientRevenue as client}
              <div
                class="entry"
                class:line-through="{!salesData.includes(client?.invoiceid)}">
                <div class="label"></div>
                <div class="detail">
                  <label
                    for="{client.invoiceid}~checkbox"
                    class="cursor-pointer"
                    class:text-red-600="{client.isDisabled}">
                    <input
                      type="checkbox"
                      class="checkboxComponent"
                      bind:group="{salesData}"
                      checked="{client.isSelected}"
                      disabled="{client.isDisabled}"
                      value="{client.invoiceid}"
                      id="{client.invoiceid}~checkbox" />
                    {client.name}
                  </label>
                </div>
                <div class="rate">{client.date}</div>
                <div class="amount">
                  {pkrFormatter().format(client.amount)}
                </div>
              </div>
            {/each}
            <div class="entry">
              <div class="label">Incentives</div>
              <div class="detail"></div>
              <div class="rate"></div>
              <div class="amount"></div>
            </div>
            {#if goalIncentive?.revenue}
              <div class="entry">
                <div class="label"></div>
                <div class="detail text-green-600 underline">
                  1D2R Incentive
                </div>
                <div class="rate"></div>
                <div class="amount">
                  {pkrFormatter().format(goalIncentive?.revenue)}
                </div>
              </div>
            {/if}
            {#if designGoal}
              <div class="entry">
                <div class="label"></div>
                <div class="detail" class:text-green-600="{designGoal > 0}">
                  Design Count Goal
                </div>
                <div class="rate"></div>
                <div class="amount">
                  {pkrFormatter().format(Math.round(designGoal))}
                </div>
              </div>
            {/if}
            {#if clientGoal}
              <div class="entry">
                <div class="label"></div>
                <div class="detail" class:text-green-600="{clientGoal > 0}">
                  Client Count Goal
                </div>
                <div class="rate"></div>
                <div class="amount">
                  {pkrFormatter().format(Math.round(clientGoal))}
                </div>
              </div>
            {/if}
            {#if mentorIncentive}
              <div class="entry">
                <div class="label"></div>
                <div class="detail" class:text-green-600="{mentorIncentive > 0}">
                  Mentorship Bonus Commission
                </div>
                <div
                  class="rate">
                  
                </div>
                <div class="amount">
                  {!totalIncentives
                    ? pkrFormatter().format(Math.round(mentorIncentive))
                    : ''}
                </div>
              </div>
            {/if}
            {#if callMinutes}
              <div class="entry">
                <div class="label"></div>
                <div class="detail" class:text-green-600="{clientGoal > 0}">
                  Call Minutes Goal
                </div>
                <div
                  class="rate"
                  class:text-green-600="{callMinutes > callMinutesTarget}"
                  class:text-red-600="{callMinutes < callMinutesTarget}">
                  {callMinutes}/{callMinutesTarget}
                </div>
                <div class="amount">
                  {!totalIncentives
                    ? pkrFormatter().format(Math.round(callsIncentive))
                    : ''}
                </div>
              </div>
            {/if}
            {#if totalIncentives}
              <div class="entry">
                <div class="label"></div>
                <div
                  class="detail"
                  class:text-green-600="{totalIncentives > 0}">
                  Total Incentives
                </div>
                <div class="rate"></div>
                <div class="amount">
                  {pkrFormatter().format(Math.round(totalIncentives))}
                </div>
              </div>
            {/if}
            <div class="entry">
              <div class="label">Subtotal</div>
              <div class="detail">
                <span class="underline italic">{salesData.length}</span> clients
                + incentives
              </div>
              <div class="rate"></div>
              <div
                class="amount leading-normal hover:font-bold hover:text-lg text-base underline">
                {pkrFormatter().format(subTotal)}
              </div>
            </div>

            <div class="taxable_allowance">
              <div class="entry">
                <div class="label">Grand Total</div>
                <div class="detail"></div>
                <div class="rate"></div>
                <div class="amount"></div>
              </div>
              <div class="entry">
                <div class="label"></div>
                <div class="detail">Basic Pay</div>
                <div class="rate"></div>
                <div class="amount">{pkrFormatter().format(basicPay)}</div>
              </div>
              <div class="entry">
                <div class="label"></div>
                <div class="detail">Leaves</div>
                <div class="rate"></div>
                <div class="amount">
                  ({pkrFormatter().format(basicPay - adjustedBasicPay)})
                </div>
              </div>
            </div>
            <div class="net_pay">
              <div class="entry">
                <div class="label">NET PAY</div>
                <div class="detail"></div>
                <div class="rate"></div>
                <div class="text-xl font-normal underline text-green-600">
                  {pkrFormatter().format(subTotal + adjustedBasicPay)}
                </div>
              </div>
            </div>
            <!-- add footnote, i.e small text at the bottom -->
            <div class="nti">
              <div class="entry">
                <div class="label">Note</div>
                <div class="detail">
                  <span class="text-xs">
                    * Contains patch orders <br />
                    ^ Contains upsell orders
                  </span>
                </div>
                <div class="rate">Variable Commission</div>
              </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  #payslip {
    background: #fff;
    border: #ccc;
  }

  @media print {
    #printPayslip {
      background-color: white;
      height: 100%;
      width: 100%;
      position: fixed;
      top: 0;
      left: -25px;
      margin: 0;
      padding: 0px;
      font-size: 17px;
      line-height: 18px;
    }
  }

  #title {
    margin-bottom: 20px;
    font-size: 38px;
    font-weight: 600;
  }

  #scope {
    border-top: 1px solid #ccc;
    border-bottom: 1px solid #ccc;
    padding: 7px 0 4px 0;
    display: flex;
    justify-content: space-around;
  }

  #scope > .scope-entry {
    text-align: center;
  }

  #scope > .scope-entry > .value {
    font-size: 14px;
    font-weight: 700;
  }

  .content {
    display: flex;
    border-bottom: 1px solid #ccc;
  }

  .content .left-panel {
    border-right: 1px solid #ccc;
    min-width: 200px;
    padding: 20px 16px 0 0;
  }

  .content .right-panel {
    width: 100%;
    padding: 10px 0 0 16px;
  }

  #employee {
    text-align: center;
    margin-bottom: 20px;
  }

  #employee #name {
    font-size: 15px;
    font-weight: 700;
  }

  #employee #email {
    font-size: 11px;
    font-weight: 300;
  }

  .details,
  .contributions,
  .ytd,
  .gross {
    margin-bottom: 20px;
  }

  .details .entry,
  .contributions .entry,
  .ytd .entry {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .details .entry .value,
  .contributions .entry .value,
  .ytd .entry .value {
    font-weight: 700;
    max-width: 130px;
    text-align: right;
  }

  .gross .entry .value {
    font-weight: 700;
    text-align: right;
    font-size: 16px;
  }

  .contributions .title,
  .ytd .title,
  .gross .title {
    font-size: 15px;
    font-weight: 700;
    border-bottom: 1px solid #ccc;
    padding-bottom: 4px;
    margin-bottom: 6px;
  }

  .content .right-panel .details {
    width: 100%;
  }

  .content .right-panel .details .entry {
    display: flex;
    padding: 0 10px;
    margin: 6px 0;
  }

  .content .right-panel .details .label {
    font-weight: 700;
    width: 120px;
  }

  .content .right-panel .details .detail {
    font-weight: 600;
    width: 350px;
  }

  .content .right-panel .details .rate {
    font-weight: 400;
    width: 100px;
    font-style: italic;
    letter-spacing: 1px;
  }

  .content .right-panel .details .amount {
    text-align: right;
    font-weight: 700;
    width: 90px;
  }

  .content .right-panel .details .net_pay,
  .content .right-panel .details .nti {
    padding: 3px 0 2px 0;
    margin-bottom: 10px;
    background: rgba(0, 0, 0, 0.04);
  }
</style>
