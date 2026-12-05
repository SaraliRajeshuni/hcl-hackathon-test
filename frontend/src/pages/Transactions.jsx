import React from 'react';
import { useEffect, useState } from "react";
import api from "../services/api";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [type, setType] = useState("");
  const [error, setError] = useState("");

  const fetchTransactions = async () => {
    try {
      setError("");

      const response = await api.get("/transactions", {
        params: {
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          type: type || undefined
        }
      });

      setTransactions(response.data.transactions);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to retrieve transactions"
      );
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();

    if (fromDate && toDate && fromDate > toDate) {
      setError("From date cannot be greater than to date");
      return;
    }

    fetchTransactions();
  };

  const clearFilters = () => {
    setFromDate("");
    setToDate("");
    setType("");
    setTimeout(fetchTransactions, 0);
  };

  return (
    <div>
      <h1>Transaction History</h1>

      <form className="filter-card" onSubmit={handleSearch}>
        <div>
          <label>From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>

        <div>
          <label>To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>

        <div>
          <label>Transaction Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All</option>
            <option value="CR">Credit</option>
            <option value="DR">Debit</option>
          </select>
        </div>

        <button type="submit">Search</button>

        <button
          type="button"
          className="secondary"
          onClick={clearFilters}
        >
          Clear
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Account Number</th>
              <th>Amount</th>
              <th>Remarks</th>
              <th>Date</th>
              <th>Type</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.accountNumber}</td>
                <td>₹{t.amount.toLocaleString("en-IN")}</td>
                <td>{t.remarks}</td>
                <td>{new Date(t.date).toLocaleDateString()}</td>
                <td className={t.type === "CR" ? "credit" : "debit"}>
                  {t.type}
                </td>
              </tr>
            ))}

            {transactions.length === 0 && (
              <tr>
                <td colSpan="6">No transactions found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Transactions;
