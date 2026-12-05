
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { customers, accounts, auditLogs } =
  require("../data/mockData");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// CUSTOMER REGISTRATION
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, consent } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All required fields must be provided"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    if (consent !== true) {
      return res.status(400).json({
        message: "Data usage consent is required"
      });
    }

    const existingCustomer = customers.find(
      c => c.email.toLowerCase() === email.toLowerCase()
    );

    if (existingCustomer) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const customerId = "C" + Date.now();

    const newCustomer = {
      id: customerId,
      name,
      email,
      password: hashedPassword,
      consent: true,
      createdAt: new Date().toISOString()
    };

    customers.push(newCustomer);

    // Create default savings account
    accounts.push({
      accountNumber: "ACC" + Date.now(),
      customerId,
      accountHolder: name,
      accountType: "Savings",
      balance: 10000,
      creationDate: new Date().toISOString()
        .split("T")[0]
    });

    auditLogs.push({
      customerId,
      action: "CUSTOMER_REGISTERED",
      date: new Date().toISOString()
    });

    res.status(201).json({
      message: "Registration successful",
      customerId
    });

  } catch (error) {
    res.status(500).json({
      message: "Registration failed"
    });
  }
});


// CUSTOMER LOGIN
router.post("/login", async (req, res) => {
  try {
    const { customerId, password } = req.body;

    if (!customerId || !password) {
      return res.status(400).json({
        message: "Customer ID and password are required"
      });
    }

    const customer = customers.find(
      c => c.id === customerId
    );

    if (!customer) {
      return res.status(401).json({
        message: "Invalid customer ID or password"
      });
    }

    const validPassword = password === customer.password

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid customer ID or password"
      });
    }

    const token = jwt.sign(
      { customerId: customer.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "30m" }
    );

    res.json({
      message: "Login successful",
      token,
      customer: {
        customerId: customer.id,
        name: customer.name,
        email: customer.email
      }
    });

  } catch (error) {
    console.log(error)
    res.status(500).json({
      message: "Login failed"
    });
  }
});


// CUSTOMER PROFILE
router.get("/profile", authMiddleware, (req, res) => {
  res.json({
    customerId: req.customer.id,
    name: req.customer.name,
    email: req.customer.email
  });
});

module.exports = router;
