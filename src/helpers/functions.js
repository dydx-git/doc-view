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
  const employees = Object.keys(employeeData).sort((a, b) => a.localeCompare(b));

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

// returns time in minutes
export function calculateReadingTime(text) {
  const wpm = 225;
  const words = text.trim().split(/\s+/).length;
  return Math.ceil(words / wpm);
}

export function getTimeDifferenceFromNow(date) {
  const now = new Date();
  const results = {};
  results['ms'] = (now - date);
  results['days'] = Math.floor(results['ms'] / 86400000); // days
  results['hours'] = Math.floor((results['ms'] % 86400000) / 3600000); // hours
  results['minutes'] = Math.round(((results['ms'] % 86400000) % 3600000) / 60000); // minutes

  return results;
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

export function getKeyWithMostValues(rawData) {
  if (rawData === undefined) return;

  const arr = rawData.map(a => a.salesrep);
  const obj = {};
  let mostFreq = 0, which = [];

  arr.forEach(ea => {
    if (!obj[ea]) {
      obj[ea] = 1;
    } else {
      obj[ea]++;
    }

    if (obj[ea] > mostFreq) {
      mostFreq = obj[ea];
      which = [ea];
    } else if (obj[ea] === mostFreq) {
      which.push(ea);
    }
  });

  return which;
}

export function range(a, b, c) {
  if (a > b) [a, b] = [b, a];
  a = b - a + 1;
  c = [];
  while (a--) c[a] = b--;
  return c
}

export function randomIntFromInterval(min, max) { // min and max included 
  min = parseInt(min);
  max = parseInt(max);
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export function getOrdinalNum(number) {
  let selector;

  if (number <= 0) {
    selector = 4;
  } else if ((number > 3 && number < 21) || number % 10 > 3) {
    selector = 0;
  } else {
    selector = number % 10;
  }

  return number + ['th', 'st', 'nd', 'rd', ''][selector];
};

const fnGetFileNameFromContentDispostionHeader = function (header) {
  const contentDisposition = header.split(';')[1];

  const result = contentDisposition.split('"')[1];

  return result;
};

export function getTailwindColors() {
  return [
    "teal", "rose", "darkRed", "darkOrange", "red",
    "orange", "yellow", "green",
    "blue", "indigo", "purple", "pink"
  ]
}

export function generateAvatar(name) {
  if (!name) {
    return "";
  }
  name = name.replace(/\W+/g, " ");
  var initials = name.split(' ').map(function (str) { return str ? str[0].toUpperCase() : ""; }).slice(0, 2).join('');
  var canvas = document.createElement('canvas');
  var radius = 30;
  var margin = 5;
  canvas.width = radius * 2 + margin * 2;
  canvas.height = radius * 2 + margin * 2;

  // Get the drawing context
  var ctx = canvas.getContext('2d');
  ctx.beginPath();
  ctx.arc(radius + margin, radius + margin, radius, 0, 2 * Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = 'grey';
  ctx.fill();
  ctx.fillStyle = "white";
  ctx.font = "bold 30px Arial";
  ctx.textAlign = 'center';
  ctx.fillText(initials, radius + 5, radius * 4 / 3 + margin);
  return canvas.toDataURL();
}

export const downloadPDF = async (postURL, body) => {
  if (typeof postURL === 'undefined') {
    console.log('no postURL given');
    return;
  }
  let headers = new Headers();
  headers.append('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');

  fetch(postURL, {
    method: 'POST',
    credentials: "include",
    headers: headers,
    body: JSON.stringify(body)
  })
    .then(async res => ({
      filename: fnGetFileNameFromContentDispostionHeader(res.headers.get('Content-Disposition')),
      blob: await res.arrayBuffer()
    }))
    .then(resObj => {
      // It is necessary to create a new blob object with mime-type explicitly set for all browsers except Chrome, but it works for Chrome too.
      const newBlob = new Blob([resObj.blob], { type: 'application/pdf' });

      // MS Edge and IE don't allow using a blob object directly as link href, instead it is necessary to use msSaveOrOpenBlob
      if (window.navigator && window.navigator.msSaveOrOpenBlob) {
        window.navigator.msSaveOrOpenBlob(newBlob);
      } else {
        // For other browsers: create a link pointing to the ObjectURL containing the blob.
        const objUrl = window.URL.createObjectURL(newBlob);

        let link = document.createElement('a');
        link.href = objUrl;
        link.download = resObj.filename;
        link.click();

        // For Firefox it is necessary to delay revoking the ObjectURL.
        setTimeout(() => { window.URL.revokeObjectURL(objUrl); }, 250);
      }
    })
    .catch((error) => {
      console.log('DOWNLOAD ERROR', error);
    });
}

export const getFraction = (decimal) => {
  for (var denominator = 1; (decimal * denominator) % 1 !== 0; denominator++);
  return { numerator: decimal * denominator, denominator: denominator };
}

export function generateUuid() {
  return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c =>
    (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
  );
}