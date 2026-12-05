
const express = require("express");

const {
  accounts,
  transactions,
} = require("../data/mockData");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ACCOUNT SUMMARY
router.get("/summary", authMiddleware, (req, res) => {
  try {
    const customerAccounts = accounts.filter(
      account => account.customerId === req.customerId
    );

    const result = customerAccounts.map(account => ({
      accountHolder: account.accountHolder,
      accountType: account.accountType,
      accountNumber: account.accountNumber,
      availableBalance: account.balance
    }));

    res.json({
      message: "Account summary retrieved",
      accounts: result
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve accounts"
    });
  }
});


// ACCOUNT DETAILS
router.get("/:accountNumber", authMiddleware, (req, res) => {
  try {
    const { accountNumber } = req.params;

    const account = accounts.find(
      a =>
        a.accountNumber === accountNumber &&
        a.customerId === req.customerId
    );

    if (!account) {
      return res.status(404).json({
        message: "Account not found"
      });
    }

    const accountTransactions = transactions
      .filter(t =>
        t.accountNumber === accountNumber &&
        t.customerId === req.customerId
      )
      .sort((a, b) =>
        new Date(b.date) - new Date(a.date)
      )
      .slice(0, 10);

    res.json({
      accountNumber: account.accountNumber,
      accountHolder: account.accountHolder,
      accountType: account.accountType,
      availableBalance: account.balance,
      creationDate: account.creationDate,
      last10Transactions: accountTransactions
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve account details"
    });
  }
});

module.exports = router;
