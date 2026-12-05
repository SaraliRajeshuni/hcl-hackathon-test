
const customers = [
  {
    id: "C101",
    name: "John",
    email: "john@gmail.com",
    password: "john123",
    transactions: [],
    accounts: []
  }
];

const accounts = [
  {
    accountNumber: "1234567890",
    customerId: "C101",
    accountHolder: "John",
    accountType: "Savings",
    balance: 50000,
    creationDate: "2024-01-15"
  },
  {
    accountNumber: "1234567891",
    customerId: "C101",
    accountHolder: "John",
    accountType: "Current",
    balance: 100000,
    creationDate: "2024-03-20"
  }
];

const beneficiaries = [
  {
    id: "B101",
    customerId: "C101",
    name: "David",
    accountNumber: "9876543210"
  }
];

const transactions = [
  {
    id: "T101",
    accountNumber: "1234567890",
    amount: 2000,
    remarks: "Shopping",
    date: "2026-12-01",
    type: "DR"
  },
  {
    id: "T102",
    accountNumber: "1234567890",
    amount: 5000,
    remarks: "Salary",
    date: "2026-12-02",
    type: "CR"
  }
];


// Scheduled / Pending Transfers
const pendingTransfers = [
  {
    id: "PT101",
    customerId: "C101",
    fromAccount: "1234567890",
    toAccount: "9876543210",
    beneficiaryName: "David",
    amount: 5000,
    remarks: "Rent payment",
    transferType: "IMPS",
    status: "PENDING",
    requestedDate: "2026-12-04T10:30:00.000Z",
    scheduledDate: "2026-12-05T12:00:00.000Z"
  },
  {
    id: "PT102",
    customerId: "C101",
    fromAccount: "1234567891",
    toAccount: "9876543210",
    beneficiaryName: "David",
    amount: 10000,
    remarks: "Personal payment",
    transferType: "NEFT",
    status: "PENDING",
    requestedDate: "2026-12-04T11:15:00.000Z",
    scheduledDate: "2026-12-05T14:00:00.000Z"
  },
  {
    id: "PT103",
    customerId: "C101",
    fromAccount: "1234567890",
    toAccount: "9876543210",
    beneficiaryName: "David",
    amount: 2500,
    remarks: "Shopping payment",
    transferType: "RTGS",
    status: "PENDING",
    requestedDate: "2026-12-05T08:30:00.000Z",
    scheduledDate: "2026-12-06T09:00:00.000Z"
  }
];

// Temporary OTP Requests
const otpRequests = [];

// Completed Transfers
const transfers = [];

module.exports = {
  customers,
  accounts,
  beneficiaries,
  transactions,
  pendingTransfers,
  otpRequests,
  transfers
};
