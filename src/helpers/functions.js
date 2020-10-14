export function groupBy(array, group) {
  var groups = {};

  if (!Array.isArray(array)) {
    return;
  }
  array.forEach(function (item) {
    var list = groups[item[group]];

    if (list) {
      list.push(item);
    } else {
      groups[item[group]] = [item];
    }
  });
  return groups;
}

export function formatSalesContributionLineChartData(rawData) {
  if (rawData === undefined) return;

  const result = { label: [], data: {} };

  result.label = rawData.label;
  result.data = rawData.data;

  return result;
}

export function formatSalesContributionBarChartData(rawData) {
  if (rawData === undefined) return;

  let result = { label: [], data: [] };

  const employeeData = rawData["data"];
  const employees = Object.keys(employeeData);

  for (let employee of employees) {
    const designs = employeeData[employee];
    const designCount = designs[designs.length - 1];
    if (designCount > 0) {
      result["data"].push(designCount);
      result["label"].push(employee);
    }
  }

  return result;
}

export function getMonthName(monthNumber) {
  monthNumber = monthNumber < 0 ? 11 : monthNumber;
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return months[monthNumber];
}

export function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}
