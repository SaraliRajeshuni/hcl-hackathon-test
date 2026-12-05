
const express = require("express");

const router = express.Router();

// PUBLIC BANK INFORMATION
router.get("/info", (req, res) => {
  res.json({
    bankName: "My Bank",
    description: "Welcome to My Bank Online Banking",
    services: [
      "Savings Account",
      "Current Account",
      "Fund Transfer",
      "Beneficiary Management",
      "Transaction History"
    ],
    contactEmail: "support@mybank.example"
  });
});

// PRIVACY POLICY
router.get("/privacy-policy", (req, res) => {
  res.json({
    title: "Privacy Policy",
    policies: [
      "Customer information is used for banking services.",
      "Customer passwords are stored as secure hashes.",
      "Customer data access is restricted.",
      "Customer consent is collected during registration."
    ]
  });
});

module.exports = router;
