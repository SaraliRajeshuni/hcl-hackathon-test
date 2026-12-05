
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useBank } from "../context/BankContext";

function Dashboard() {
  const {
    accounts,
    loadBankData
  } = useBank();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const customer = JSON.parse(
    localStorage.getItem("customer") || "{}"
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError("");
        await loadBankData();
      } catch (err) {
        setError("Unable to load accounts");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [loadBankData]);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <div>
      <h1>
        Welcome, {customer.name || "Customer"}!
      </h1>

      <p>Here is your account summary.</p>

      {error && (
        <div className="error">{error}</div>
      )}

      <div className="account-grid">
        <table>
          <thead>
            <tr>
              <th>Account Holder Name</th>
              <th>Account Type</th>
              <th>Account Number</th>
              <th>Available Balance</th>
              <th>View Details</th>
            </tr>
          </thead>

          <tbody>
            {accounts.length > 0 ? (
              accounts.map((account) => (
                <tr key={account.accountNumber}>
                  <td>{account.accountHolder}</td>
                  <td>{account.accountType}</td>
                  <td>{account.accountNumber}</td>
                  <td>{account.availableBalance}</td>
                  <td>
                    <Link
                      to={`/account/${account.accountNumber}`}
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">
                  No accounts available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2>Banking Services</h2>

      <div className="service-grid">
        <Link
          to="/beneficiaries"
          className="service-card"
        >
          Manage Beneficiaries
        </Link>

        <Link
          to="/transfer"
          className="service-card"
        >
          Fund Transfer
        </Link>

        <Link
          to="/transactions"
          className="service-card"
        >
          Transaction History
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
