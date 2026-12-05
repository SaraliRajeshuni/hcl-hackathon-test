

import React from 'react';
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

function AccountDetails() {
  const { accountNumber } = useParams();

  const [account, setAccount] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await api.get(
          `/accounts/${accountNumber}`
        );

        setAccount(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to fetch account details"
        );
      }
    };

    fetchDetails();
  }, [accountNumber]);

  if (error) return <div className="error">{error}</div>;

  if (!account) return <p>Loading account details...</p>;

  return (
    <div>
      <h1>Account Details</h1>

      <div className="account-card">
        <h2>{account.accountType} Account</h2>

        <p>Account Holder: {account.accountHolder}</p>

        <p>Account Number: {account.accountNumber}</p>

        <h2>
          Available Balance: ₹
          {Number(account.availableBalance).toLocaleString("en-IN")}
        </h2>

        <p>Creation Date: {account.creationDate}</p>
      </div>

      <h2>Last 10 Transactions</h2>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Amount</th>
              <th>Remarks</th>
              <th>Date</th>
              <th>Type</th>
            </tr>
          </thead>

          <tbody>
            {account.last10Transactions.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>₹{t.amount.toLocaleString("en-IN")}</td>
                <td>{t.remarks}</td>
                <td>{new Date(t.date).toLocaleDateString()}</td>
                <td className={t.type === "CR" ? "credit" : "debit"}>
                  {t.type}
                </td>
              </tr>
            ))}

            {account.last10Transactions.length === 0 && (
              <tr>
                <td colSpan="5">No transactions available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AccountDetails;
