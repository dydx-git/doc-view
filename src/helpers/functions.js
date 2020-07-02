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