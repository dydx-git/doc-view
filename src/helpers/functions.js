export function groupBy(array, group) {
    var groups = {};

    if (!Array.isArray(array)) {
        return;
    }
    array.forEach(function(item) {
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

export function SortAccentColorsByEmployees(employees, colors, colorType, opacity = 0.5) {
    if (!colors) return colors;

    const result = [];
    for (const employee of employees) {
        if (colors.hasOwnProperty(employee))
            result.push(hexToRgbaString(colors[employee][colorType], opacity));
        else
            result.push(hexToRgbaString("#000000", opacity));
    }
    return result;
}

export function hexToRgbaString(hex, opacity = 0.5) {
    const rgb = hexToRgb(hex);
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${opacity})`;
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
    let mostFreq = 0,
        which = [];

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

/** Color functions start **/
export function getMonochromeColors(hex, results = 6) {
    let hsv = hexToHsv(hex);
    let h = hsv.h,
        s = hsv.s,
        v = hsv.v;
    const ret = [];
    const modification = 1 / results;

    while (results--) {
        ret.push(hsvToHex(... { h: h, s: s, v: v }));
        v = (v + modification) % 1;
    }

    return ret;
}

export function hexToHsv(hex) {
    return rgbToHsv(...hexToRgb(hex));
}

export function hsvToHex(hex) {
    return rgbToHex(...hsvToRgb(hex));
}

export function hexToRgb(hex) {
    return hex.replace(/^#?([a-f\d])([a-f\d])([a-f\d])$/i, (m, r, g, b) => '#' + r + r + g + g + b + b)
        .substring(1).match(/.{2}/g)
        .map(x => parseInt(x, 16));
}

export function rgbToHsv(r, g, b) {

    r = bound01(r, 255);
    g = bound01(g, 255);
    b = bound01(b, 255);

    var max = mathMax(r, g, b),
        min = mathMin(r, g, b);
    var h, s, v = max;

    var d = max - min;
    s = max === 0 ? 0 : d / max;

    if (max == min) {
        h = 0; // achromatic
    } else {
        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / d + 2;
                break;
            case b:
                h = (r - g) / d + 4;
                break;
        }
        h /= 6;
    }
    return { h: h, s: s, v: v };
}

export function hsvToRgb(h, s, v) {

    h = bound01(h, 360) * 6;
    s = bound01(s, 100);
    v = bound01(v, 100);

    var i = Math.floor(h),
        f = h - i,
        p = v * (1 - s),
        q = v * (1 - f * s),
        t = v * (1 - (1 - f) * s),
        mod = i % 6,
        r = [v, q, p, p, t, v][mod],
        g = [t, v, v, q, p, p][mod],
        b = [p, p, t, v, v, q][mod];

    return { r: r * 255, g: g * 255, b: b * 255 };
}

export function rgbToHex(r, g, b, allow3Char = false) {

    var hex = [
        pad2(mathRound(r).toString(16)),
        pad2(mathRound(g).toString(16)),
        pad2(mathRound(b).toString(16))
    ];

    // Return a 3 character hex if possible
    if (allow3Char && hex[0].charAt(0) == hex[0].charAt(1) && hex[1].charAt(0) == hex[1].charAt(1) && hex[2].charAt(0) == hex[2].charAt(1)) {
        return hex[0].charAt(0) + hex[1].charAt(0) + hex[2].charAt(0);
    }

    return hex.join("");
}
/** Color functions end **/

export function range(a, b, c) {
    if (a > b)[a, b] = [b, a];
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

const fnGetFileNameFromContentDispostionHeader = function(header) {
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
    var initials = name.split(' ').map(function(str) { return str ? str[0].toUpperCase() : ""; }).slice(0, 2).join('');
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

export const downloadPDF = async(postURL, body) => {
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
    for (var denominator = 1;
        (decimal * denominator) % 1 !== 0; denominator++);
    return { numerator: decimal * denominator, denominator: denominator };
}

export function generateUuid() {
    return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c =>
        (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
    );
}