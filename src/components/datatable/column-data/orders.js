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
                '<div>' +
                '<Button name="editOrderBtn" class="mr-2 border-none"><img class="h-10 w-10" src="http://localhost/doc-view/public/img/icons/edit.svg"/></Button>'
                +
                '<Button name="deleteOrderBtn" class="mr-2 border-none"><img class="h-10 w-10" src="http://localhost/doc-view/public/img/icons/trash.svg"/></Button>'
                + '</div>'
            );
        },
        numeric: false,
        html: true
    }
]