

import React from 'react';
import { useEffect, useState } from "react";
import api from "../services/api";
import { useBank } from "../context/BankContext";

function FundTransfer() {
  const {
  accounts,
  beneficiaries,
  loadBankData,
  refreshAccounts
} = useBank();

  const [form, setForm] = useState({
    accountNumber: "",
    beneficiaryId: "",
    amount: "",
    remarks: ""
  });

  const [referenceId, setReferenceId] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    loadBankData().catch(() => {
      setError("Unable to load banking information");
    });
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // REQUEST OTP
  const requestOtp = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setReferenceId("");
    setOtp("");
    setDevOtp("");

    try {
      const response = await api.post(
        "/transfers/request-otp",
        {
          ...form,
          amount: Number(form.amount)
        }
      );

      setReferenceId(response.data.referenceId);
      setDevOtp(response.data.devOtp || "");

      setMessage(response.data.message);

    } catch (err) {
      setError(
        err.response?.data?.message || "OTP request failed"
      );
    }
  };

  // VERIFY OTP
  const verifyOtp = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      const response = await api.post(
        "/transfers/verify-otp",
        {
          referenceId,
          otp
        }
      );

      setBalance(response.data.updatedBalance);

      setMessage(response.data.message);

      setReferenceId("");
      setOtp("");
      setDevOtp("");

      // Refresh account summary
      await refreshAccounts();

    } catch (err) {
      setError(
        err.response?.data?.message || "OTP verification failed"
      );
    }
  };

  return (
    <div>
      <h1>Fund Transfer</h1>

      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}

      {!referenceId ? (
        <form className="form-card" onSubmit={requestOtp}>
          <h2>Transfer Details</h2>

          <label htmlFor="accountNumber">Source Account</label>
          <select
            name="accountNumber"
            value={form.accountNumber}
            onChange={handleChange}
            required
          >
            <option value="">Select Account</option>

            {accounts.map((a) => (
              <option
                key={a.accountNumber}
                value={a.accountNumber}
              >
                {a.accountType} - {a.accountNumber} -
                ₹{a.availableBalance}
              </option>
            ))}
          </select>

          <label htmlFor="beneficiaryId">Beneficiary</label>
          <select
            name="beneficiaryId"
            value={form.beneficiaryId}
            onChange={handleChange}
            required
          >
            <option value="">Select Beneficiary</option>

            {beneficiaries.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} - {b.accountNumber}
              </option>
            ))}
          </select>

          <label htmlFor="amount">Amount (₹)</label>
          <input
            type="number"
            name="amount"
            min="1"
            step="1"
            value={form.amount}
            onChange={handleChange}
            required
          />

          <label  htmlFor="remarks">Comments / Remarks</label>
          <textarea
            name="remarks"
            value={form.remarks}
            onChange={handleChange}
            placeholder="Enter remarks"
          />

          <button type="submit">Request OTP</button>
        </form>
      ) : (
        <form className="form-card" onSubmit={verifyOtp}>
          <h2>OTP Verification</h2>

          <p>
            An OTP has been generated for your transfer.
          </p>

          {devOtp && (
            <div className="success">
              Demo OTP: <strong>{devOtp}</strong>
            </div>
          )}

          <label>Enter OTP</label>

          <input
            type="text"
            inputMode="numeric"
            maxLength="6"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, ""))
            }
            placeholder="Enter 6 digit OTP"
            required
          />

          <button type="submit">Verify OTP & Transfer</button>

          <button
            type="button"
            className="secondary"
            onClick={() => {
              setReferenceId("");
              setOtp("");
              setDevOtp("");
              setMessage("");
            }}
          >
            Cancel Transfer
          </button>
        </form>
      )}

      {balance !== null && (
        <div className="account-card">
          <h3>Updated Account Balance</h3>
          <h2>₹{balance.toLocaleString("en-IN")}</h2>
        </div>
      )}
    </div>
  );
}

export default FundTransfer;
