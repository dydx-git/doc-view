export default [
    // Array of objects
    {
        label: "clientid", // Column name
        field: "clientid", // Field name from row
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
        label: "Phone", // Column name
        field: "phone", // Field name from row
        numeric: false, // Affects sorting
        html: false // Escapes output if false.
    },
    {
        label: "Email", // Column name
        field: "email", // Field name from row
        numeric: false, // Affects sorting
        html: false // Escapes output if false.
    },
    {
        label: "Employee",
        field: "employeename",
        numeric: false,
        html: false
    },
    {
        label: "Action",
        field: function (data) {
            return (
                '<div class="py-2">' +
                '<Button name="editClientBtn" class="text-sm mr-2 shadow bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded">Edit</Button>'
                +
                '<Button name="deleteClientBtn" class="text-sm mr-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 shadow rounded">Delete</Button>'
                + '</div>'
            );
        },
        numeric: false,
        html: true
    },
    {
        label: "Invoice",
        field: function (data) {
            return (
                '<div class="py-2">' +
                '<Button name="invoiceClientBtn" class="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 shadow rounded">Invoice</Button>'
                + '</div>'
            );
        },
        numeric: false,
        html: true
    }
]