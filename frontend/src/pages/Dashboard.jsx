import React from 'react';
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const customer = JSON.parse(
    localStorage.getItem("customer") || "{}"
  );

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await api.get("/accounts/summary");
        setAccounts(response.data.accounts);
      } catch (err) {
        setError("Unable to load accounts");
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div>
      <h1>Welcome, {customer.name || "Customer"}!</h1>
      <p>Here is your account summary.</p>

      {error && <div className="error">{error}</div>}

      <div className="account-grid">
        <table>
          <thead>
            <th>Account Holder Name</th>
            <th>Account Type</th>
            <th>Account Number</th>
            <th>Available Balance</th>
            <th>View Details</th>
          </thead>
        {accounts.map((account) => (
            <tr>
              <td>{account.accountHolder}</td>
              <td>{account.accountType}</td>
              <td>{account.accountNumber}</td>
              <td>{account.availableBalance}</td>
              <td><Link to={`/account/${account.accountNumber}`}>
              View Details
            </Link></td>
            </tr>
        ))}
        </table>
      </div>

      <h2>Banking Services</h2>

      <div className="service-grid">
        <Link to="/beneficiaries" className="service-card">
          Manage Beneficiaries
        </Link>

        <Link to="/transfer" className="service-card">
          Fund Transfer
        </Link>

        <Link to="/transactions" className="service-card">
          Transaction History
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
