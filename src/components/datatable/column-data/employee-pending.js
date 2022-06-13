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
            const isReadyToSend = data.statusDesc == "pending" && data.ssc == 1 && data.bwd_threadId;
            console.log(data.statusDesc);
            console.log(data.ssc);
            console.log(data.bwd_threadid);
            if (isReadyToSend) {
                switch (data.approvedBy) {
                    case null:
                    case "":
                        result = "Approval Pending";
                        break;

                    case "0":
                    case 0:
                        result = "Revision Needed";
                        break;

                    default:
                        result = "Approved";
                        break;
                }
            }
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