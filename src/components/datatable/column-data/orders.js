export default [
    // Array of objects
    {
        label: "Serial", // Column name
        field: "serial", // Field name from row
        numeric: true, // Affects sorting
        html: false // Escapes output if false.
    },
    {
        label: "Name", // Column name
        field: "name", // Field name from row
        numeric: false, // Affects sorting
        html: false // Escapes output if false.
    },
    {
        label: "Price",
        field: function (data) {
            return "$" + data.price;
        },
        numeric: false,
        html: true
    },
    {
        label: "Client",
        field: "clientname",
        numeric: false,
        html: false
    },
    {
        label: "Vendor",
        field: "vendorname",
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
        label: "Status",
        field: function (data) {
            return (
                '<button name="statusChangeBtn" class="border-none">' +
                data.statusInfo +
                "</button>"
            );
        },
        numeric: false,
        html: true
    },
    {
        label: "Status",
        field: "statusInfo",
        numeric: true,
        html: false
    },
    {
        label: "Action",
        field: function (data) {
            return (
                '<div class="py-2">' +
                '<Button name="editOrderBtn" class="text-sm mr-2 shadow bg-gray-300 border-none hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded">Edit</Button>'
                +
                '<Button name="deleteOrderBtn" class="text-sm mr-2 bg-gray-300 border-none hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 shadow rounded">Delete</Button>'
                + '</div>'
            );
        },
        numeric: false,
        html: true
    }
]