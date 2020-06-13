export default [
    // Array of objects
    {
        label: "Clients", // Column name
        field: "clientname", // Field name from row
        numeric: false, // Affects sorting
        html: false // Escapes output if false.
    },
    {
        label: "Amount Due", // Column name
        field: "awss", // Field name from row
        numeric: true, // Affects sorting
        html: false // Escapes output if false.
    },
    {
        label: "Amount Due",
        field: function (data) {
            return "$" + data.awss;
        },
        numeric: false,
        html: true
    },
    {
        label: "Status",
        field: function (data) {
            return (
                '<button name="statusChangeBtn" class="outline-none">' +
                data.status +
                "</button>"
            );
        },
        numeric: false,
        html: true
    },
    {
        label: "Status",
        field: "status",
        numeric: true,
        html: false
    },
    {
        label: "Invoice No.",
        field: "id",
        numeric: false,
        html: false
    },
    {
        label: "Time",
        field: "date",
        numeric: false,
        html: false
    },
    {
        label: "Payment Method",
        field: "date",
        numeric: false,
        html: false
    },
    {
        label: "Service Charges",
        field: function (data) {
            return "$" + (data.awss - data.amount);
        },
        numeric: false,
        html: true
    }
]