export default [
    // Array of objects
    {
        label: "Name", // Column name
        field: "name", // Field name from row
        numeric: false, // Affects sorting
        html: false, // Escapes output if false.
    },
    {
        label: "Price",
        field: function(data) {
            return "$" + data.price;
        },
        numeric: false,
        html: true,
    },
    {
        label: "Client",
        field: "clientname",
        numeric: false,
        html: false,
    },
    {
        label: "Vendor",
        field: "vendorname",
        numeric: false,
        html: false,
    },
    {
        label: "Time",
        field: "date",
        numeric: false,
        html: false,
    },
    {
        label: "Status",
        field: function(data) {
            let result = data.statusInfo;
            if (result == "Send") result = 'Approved';
            return (
                '<button name="statusChangeBtn" class="relative border-none">' +
                result +
                "</button>"
            );
        },
        numeric: false,
        html: true,
    },
];