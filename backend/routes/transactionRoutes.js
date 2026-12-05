
const express = require("express");

const {
  transactions,
  accounts
} = require("../data/mockData");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);


// GET TRANSACTIONS WITH FILTERS
router.get("/", (req, res) => {
  try {
    const {
      fromDate,
      toDate,
      accountNumber,
      type
    } = req.query;

    if (fromDate && isNaN(Date.parse(fromDate))) {
      return res.status(400).json({
        message: "Invalid fromDate"
      });
    }

    if (toDate && isNaN(Date.parse(toDate))) {
      return res.status(400).json({
        message: "Invalid toDate"
      });
    }

    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({
        message: "fromDate cannot be after toDate"
      });
    }

    // Only accounts owned by this customer
    const customerAccountNumbers = accounts
      .filter(a => a.customerId === req.customerId)
      .map(a => a.accountNumber);

    let result = transactions.filter(t =>
      t.customerId === req.customerId &&
      customerAccountNumbers.includes(t.accountNumber)
    );

    if (accountNumber) {
      if (!customerAccountNumbers.includes(accountNumber)) {
        return res.status(404).json({
          message: "Account not found"
        });
      }

      result = result.filter(
        t => t.accountNumber === accountNumber
      );
    }

    if (fromDate) {
      result = result.filter(
        t => t.date.slice(0, 10) >= fromDate
      );
    }

    if (toDate) {
      result = result.filter(
        t => t.date.slice(0, 10) <= toDate
      );
    }

    if (type) {
      if (!["CR", "DR"].includes(type)) {
        return res.status(400).json({
          message: "Type must be CR or DR"
        });
      }

      result = result.filter(t => t.type === type);
    }

    result.sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    );

    res.json({
      message: "Transactions retrieved successfully",
      totalTransactions: result.length,
      transactions: result
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve transactions"
    });
  }
});


// GET TRANSACTION BY ID
router.get("/:id", (req, res) => {
  const transaction = transactions.find(
    t =>
      t.id === req.params.id &&
      t.customerId === req.customerId
  );

  if (!transaction) {
    return res.status(404).json({
      message: "Transaction not found"
    });
  }

  res.json({
    transaction
  });
});

module.exports = router;
