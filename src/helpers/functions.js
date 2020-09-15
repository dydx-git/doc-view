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

    const months = Object.keys(rawData);
    months.pop(); // remove the current month
    delete rawData[months[0]];
    months.shift() // remove the month at the zeroth place
    result['label'].push(months);

    for (const key1 in rawData) {
        const innerObject = rawData[key1];
        for (const key2 in innerObject) {
            const element = innerObject[key2];
            if (result.data.hasOwnProperty(element.name)) {
                result.data[element.name].push(element.count);
            } else {
                result.data[element.name] = [];
                result.data[element.name].push(element.count);
            }
        }
    }

    for (const key in result.data) {
        result.data[key].pop(); // remove the last month because it's already being used in bar chart
    }

    return result;
}

export function formatSalesContributionBarChartData(rawData) {
    if (rawData === undefined) return;

    let result = { label: [], data: [] };

    const employeeData = rawData['data'];
    const employees = Object.keys(employeeData);

    for (let employee of employees) {
        const designs = employeeData[employee];
        const designCount = designs[designs.length - 1];
        if (designCount > 0) {
            result['data'].push(designCount);
            result['label'].push(employee);
        }
    }

    console.log(result);
    return result;
    // let currentDate = new Date();
    // this formats the current date as YYYY-MM
    // let yearMonthString = `${currentDate.getFullYear()}-${(currentDate.getMonth() < 9 ? '0' : '') + (currentDate.getMonth() + 1)}`;
    // let arrayOfDataObjects = Object.values(rawData[yearMonthString]);

    // let result = { label: [], data: [] };

    // for (const entry of arrayOfDataObjects) {
    //     result['label'].push(entry.name);
    //     result['data'].push(entry.count);
    // }

    // return result;
}