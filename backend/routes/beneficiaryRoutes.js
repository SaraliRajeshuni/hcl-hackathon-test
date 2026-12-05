
const express = require("express");

const {
  beneficiaries,
  auditLogs
} = require("../data/mockData");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);


// GET ALL BENEFICIARIES
router.get("/", (req, res) => {
  const result = beneficiaries.filter(
    b => b.customerId === req.customerId
  );

  res.json({
    message: "Beneficiaries retrieved",
    beneficiaries: result
  });
});


// ADD BENEFICIARY
router.post("/", (req, res) => {
  try {
    const { name, accountNumber } = req.body;

    if (!name || !accountNumber) {
      return res.status(400).json({
        message: "Name and account number are required"
      });
    }

    const duplicate = beneficiaries.find(
      b =>
        b.customerId === req.customerId &&
        b.accountNumber === accountNumber
    );

    if (duplicate) {
      return res.status(409).json({
        message: "Beneficiary already exists"
      });
    }

    const newBeneficiary = {
      id: "B" + Date.now(),
      customerId: req.customerId,
      name,
      accountNumber
    };

    beneficiaries.push(newBeneficiary);

    res.status(201).json({
      message: "Beneficiary added successfully",
      beneficiary: newBeneficiary
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to add beneficiary"
    });
  }
});


// UPDATE BENEFICIARY
router.put("/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { name, accountNumber } = req.body;

    const beneficiary = beneficiaries.find(
      b => b.id === id && b.customerId === req.customerId
    );

    if (!beneficiary) {
      return res.status(404).json({
        message: "Beneficiary not found"
      });
    }

    if (!name || !accountNumber) {
      return res.status(400).json({
        message: "Name and account number are required"
      });
    }

    const duplicate = beneficiaries.find(
      b =>
        b.id !== id &&
        b.customerId === req.customerId &&
        b.accountNumber === accountNumber
    );

    if (duplicate) {
      return res.status(409).json({
        message: "Another beneficiary has this account number"
      });
    }

    beneficiary.name = name;
    beneficiary.accountNumber = accountNumber;

    res.json({
      message: "Beneficiary updated successfully",
      beneficiary
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to update beneficiary"
    });
  }
});


// DELETE BENEFICIARY
router.delete("/:id", (req, res) => {
  const index = beneficiaries.findIndex(
    b => b.id === req.params.id &&
         b.customerId === req.customerId
  );

  if (index === -1) {
    return res.status(404).json({
      message: "Beneficiary not found"
    });
  }

  beneficiaries.splice(index, 1);

  res.json({
    message: "Beneficiary deleted successfully"
  });
});

module.exports = router;
