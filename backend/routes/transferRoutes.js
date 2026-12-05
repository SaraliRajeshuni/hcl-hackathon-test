
const express = require("express");
const bcrypt = require("bcryptjs");
const { randomInt, randomUUID } = require("crypto");

const {
  accounts,
  beneficiaries,
  pendingTransfers,
  otpRequests,
  transfers,
  transactions,
} = require("../data/mockData");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);


// =====================================
// REQUEST OTP
// =====================================

router.post("/request-otp", async (req, res) => {
  try {
    const {
      accountNumber,
      beneficiaryId,
      amount,
      remarks
    } = req.body;

    // Validate input
    if (!accountNumber || !beneficiaryId || amount === undefined) {
      return res.status(400).json({
        message: "Account, beneficiary and amount are required"
      });
    }

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).json({
        message: "Enter a valid whole-number amount"
      });
    }

    // Find source account
    const account = accounts.find(
      a =>
        a.accountNumber === accountNumber &&
        a.customerId === req.customerId
    );

    if (!account) {
      return res.status(404).json({
        message: "Source account not found"
      });
    }

    // Find beneficiary
    const beneficiary = beneficiaries.find(
      b =>
        b.id === beneficiaryId &&
        b.customerId === req.customerId
    );

    if (!beneficiary) {
      return res.status(404).json({
        message: "Beneficiary not found"
      });
    }

    // Check balance
    if (account.balance < amount) {
      return res.status(400).json({
        message: "Insufficient balance"
      });
    }

    // Remove previous pending OTP requests
    for (let i = otpRequests.length - 1; i >= 0; i--) {
      if (
        otpRequests[i].customerId === req.customerId &&
        otpRequests[i].status === "PENDING"
      ) {
        otpRequests.splice(i, 1);
      }
    }

    // Generate OTP
    const otp = String(randomInt(100000, 1000000));

    const otpHash = await bcrypt.hash(otp, 10);

    const referenceId = randomUUID();

    // Store OTP request in shared array
    otpRequests.push({
      referenceId,
      customerId: req.customerId,
      accountNumber,
      beneficiaryId,
      amount,
      remarks: remarks || "",
      otpHash,
      attempts: 0,
      expiresAt: Date.now() + 5 * 60 * 1000,
      status: "PENDING"
    });

    // Mock email service
    console.log(
      `MOCK EMAIL OTP for ${req.customer.email}: ${otp}`
    );

    console.log("========== OTP DEBUG ==========");

console.log("Received referenceId:", referenceId);
console.log("Logged in customerId:", req.customerId);

console.log("OTP Requests:", otpRequests);

console.log("================================");

    const response = {
      message: "OTP generated successfully",
      referenceId,
      expiresIn: 300
    };

    // Development testing only
    if (process.env.NODE_ENV !== "production") {
      response.devOtp = otp;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("OTP generation error:", error);

    return res.status(500).json({
      message: "Unable to generate OTP"
    });
  }
});


// =====================================
// VERIFY OTP AND COMPLETE TRANSFER
// =====================================

router.post("/verify-otp", async (req, res) => {
  try {
    const { referenceId, otp } = req.body;

    if (!referenceId || otp === undefined || otp === null) {
      return res.status(400).json({
        message: "Reference ID and OTP are required"
      });
    }

    // Find OTP request from the SAME array
    const pending = otpRequests.find(
      p =>
        p.referenceId === referenceId &&
        p.customerId === req.customerId
    );

    if (!pending || pending.status !== "PENDING") {
      return res.status(400).json({
        message: "Invalid or already processed transfer"
      });
    }

    // Check expiry
    if (Date.now() > pending.expiresAt) {
      pending.status = "EXPIRED";

      return res.status(400).json({
        message: "OTP expired. Please request a new OTP"
      });
    }

    // Verify OTP
    const validOtp = await bcrypt.compare(
      String(otp),
      pending.otpHash
    );

    if (!validOtp) {
      pending.attempts++;

      if (pending.attempts >= 5) {
        pending.status = "LOCKED";
      }

      return res.status(400).json({
        message: "Incorrect OTP",
        remainingAttempts: 5 - pending.attempts
      });
    }

    // Find source account again
    const account = accounts.find(
      a =>
        a.accountNumber === pending.accountNumber &&
        a.customerId === req.customerId
    );

    // Find beneficiary again
    const beneficiary = beneficiaries.find(
      b =>
        b.id === pending.beneficiaryId &&
        b.customerId === req.customerId
    );

    if (!account || !beneficiary) {
      pending.status = "FAILED";

      return res.status(400).json({
        message: "Account or beneficiary no longer available"
      });
    }

    // Check balance again
    if (account.balance < pending.amount) {
      pending.status = "FAILED";

      return res.status(400).json({
        message: "Insufficient balance"
      });
    }

    // =====================================
    // COMPLETE FUND TRANSFER
    // =====================================

    account.balance -= pending.amount;

    const transferId = "TR" + Date.now();
    const transactionId = "TX" + Date.now();

    const currentDate = new Date().toISOString();

    // Create transfer record
    const transfer = {
      id: transferId,
      customerId: req.customerId,
      accountNumber: account.accountNumber,
      beneficiaryId: beneficiary.id,
      beneficiaryName: beneficiary.name,
      beneficiaryAccount: beneficiary.accountNumber,
      amount: pending.amount,
      remarks: pending.remarks,
      date: currentDate,
      status: "SUCCESS"
    };

    transfers.push(transfer);

    // Create transaction record
    transactions.push({
      id: transactionId,
      customerId: req.customerId,
      accountNumber: account.accountNumber,
      amount: pending.amount,
      remarks: pending.remarks || "Fund Transfer",
      date: currentDate,
      type: "DR",
      transferId
    });

    // Update OTP status
    pending.status = "COMPLETED";
    pending.otpHash = null;

    return res.status(200).json({
      message: "Fund transfer successful",
      transfer,
      updatedBalance: account.balance
    });

  } catch (error) {
    console.error("Transfer verification error:", error);

    return res.status(500).json({
      message: "Fund transfer failed"
    });
  }
});


// =====================================
// VIEW TRANSFER HISTORY
// =====================================

router.get("/", (req, res) => {
  try {
    const customerTransfers = transfers
      .filter(t => t.customerId === req.customerId)
      .sort((a, b) =>
        new Date(b.date) - new Date(a.date)
      );

    return res.status(200).json({
      message: "Transfer history retrieved",
      transfers: customerTransfers
    });

  } catch (error) {
    console.error("Transfer history error:", error);

    return res.status(500).json({
      message: "Unable to retrieve transfer history"
    });
  }
});

module.exports = router;
