export default [
  // Array of objects
  {
    label: "Clients", // Column name
    field: "clientname", // Field name from row
    numeric: false, // Affects sorting
    html: false, // Escapes output if false.
  },
  {
    label: "Total Due", // Column name
    field: "awss", // Field name from row
    numeric: true, // Affects sorting
    html: false, // Escapes output if false.
  },
  {
    label: "Total Due",
    field: function (data) {
      return "<p class='py-2'> $" + data.awss + "</p>";
    },
    numeric: false,
    html: true,
  },
  {
    label: "Status",
    field: function (data) {
      return (
        '<button name="statusChangeBtn" class="outline-none">' +
        data.statusInfo +
        "</button>"
      );
    },
    numeric: false,
    html: true,
  },
  {
    label: "Status",
    field: "status",
    numeric: true,
    html: false,
  },
  {
    label: "Inv. #",
    field: function (data) {
      return "#" + data.id;
    },
    numeric: false,
    html: false,
  },
  {
    label: "Email",
    field: "email",
    numeric: false,
    html: false,
  },
  {
    label: "Month",
    field: "date",
    numeric: false,
    html: false,
  },
  {
    label: "Company",
    field: "companyname",
    numeric: false,
    html: false,
  },
  {
    label: "Pay Method",
    field: "paym",
    numeric: false,
    html: false,
  },
  {
    label: "W/O Charges",
    field: function (data) {
      return "$" + (parseInt(data.amount)).toFixed(2);
    },
    numeric: false,
    html: true,
  },
];
