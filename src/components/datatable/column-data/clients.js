export default [
  // Array of objects
  {
    label: "clientid", // Column name
    field: "clientid", // Field name from row
    numeric: true, // Affects sorting
    html: false, // Escapes output if false.
  },
  {
    label: "Name", // Column name
    field: "clientname", // Field name from row
    numeric: false, // Affects sorting
    html: false, // Escapes output if false.
  },
  {
    label: "Phone", // Column name
    field: "phone", // Field name from row
    numeric: false, // Affects sorting
    html: false, // Escapes output if false.
  },
  {
    label: "Email", // Column name
    field: "email", // Field name from row
    numeric: false, // Affects sorting
    html: false, // Escapes output if false.
  },
  {
    label: "Employee",
    field: "employeename",
    numeric: false,
    html: false,
  },
  {
    label: "Action",
    field: function (data) {
      return (
        "<div>" +
        '<Button class="mr-2 border-none"><img class="h-10 w-10" name="editClientBtn" src="/img/icons/edit.svg"/></Button>' +
        '<Button class="mr-2 border-none"><img class="h-10 w-10" name="deleteClientBtn" src="/img/icons/trash.svg"/></Button>' +
        "</div>"
      );
    },
    numeric: false,
    html: true,
  },
  {
    label: "Invoice",
    field: function (data) {
      return (
        '<div class="py-2">' +
        '<Button class="border-none"><img class="h-10 w-10" name="invoiceClientBtn" src="/img/icons/pdf.svg"/></Button>' +
        "</div>"
      );
    },
    numeric: false,
    html: true,
  },
];
