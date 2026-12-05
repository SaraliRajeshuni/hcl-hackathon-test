
import React, { useEffect, useState } from "react";
import { useBank } from "../context/BankContext";

function Beneficiaries() {

  const {
    beneficiaries,
    refreshBeneficiaries,
    addBeneficiary,
    updateBeneficiary,
    deleteBeneficiary
  } = useBank();

  const [form, setForm] = useState({
    name: "",
    accountNumber: ""
  });

  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load beneficiaries
  useEffect(() => {
    refreshBeneficiaries().catch(() => {
      setError("Unable to load beneficiaries");
    });
  }, []);

  // Add or update beneficiary
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      if (editId) {
        await updateBeneficiary(editId, form);
        setMessage("Beneficiary updated successfully");
      } else {
        await addBeneficiary(form);
        setMessage("Beneficiary added successfully");
      }

      setForm({
        name: "",
        accountNumber: ""
      });

      setEditId(null);

    } catch (err) {
      setError(
        err.response?.data?.message || "Operation failed"
      );
    }
  };

  // Edit beneficiary
  const handleEdit = (beneficiary) => {
    setEditId(beneficiary.id);

    setForm({
      name: beneficiary.name,
      accountNumber: beneficiary.accountNumber
    });
  };

  // Delete beneficiary
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this beneficiary?")) return;

    setMessage("");
    setError("");

    try {
      await deleteBeneficiary(id);
      setMessage("Beneficiary deleted successfully");

    } catch (err) {
      setError("Unable to delete beneficiary");
    }
  };

  return (
    <div>
      <h1>Manage Beneficiaries</h1>

      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}

      <form className="form-card" onSubmit={handleSubmit}>

        <h2>{editId ? "Edit Beneficiary" : "Add Beneficiary"}</h2>

        <label>Beneficiary Name</label>

        <input
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          required
        />

        <label>Destination Account Number</label>

        <input
          value={form.accountNumber}
          onChange={(e) =>
            setForm({ ...form, accountNumber: e.target.value })
          }
          required
        />

        <button type="submit">
          {editId ? "Update Beneficiary" : "Add Beneficiary"}
        </button>

        {editId && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setEditId(null);
              setForm({
                name: "",
                accountNumber: ""
              });
            }}
          >
            Cancel
          </button>
        )}

      </form>

      <h2>Beneficiary List</h2>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Account Number</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {beneficiaries.map((b) => (
              <tr key={b.id}>
                <td>{b.name}</td>
                <td>{b.accountNumber}</td>

                <td>
                  <button onClick={() => handleEdit(b)}>
                    Edit
                  </button>

                  <button
                    className="danger"
                    onClick={() => handleDelete(b.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {beneficiaries.length === 0 && (
              <tr>
                <td colSpan="3">No beneficiaries found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default Beneficiaries;
