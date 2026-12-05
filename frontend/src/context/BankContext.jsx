
import React, { createContext, useContext, useState } from "react";
import api from "../services/api";

const BankContext = createContext();

export const BankProvider = ({ children }) => {
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);

  // Fetch accounts and beneficiaries
  const loadBankData = async () => {
    try {
      const [accountResponse, beneficiaryResponse] =
        await Promise.all([
          api.get("/accounts/summary"),
          api.get("/beneficiaries")
        ]);

      setAccounts(accountResponse.data.accounts);
      setBeneficiaries(beneficiaryResponse.data.beneficiaries);

    } catch (error) {
      console.error("Unable to load banking information", error);
      throw error;
    }
  };

  // Fetch only beneficiaries
  const refreshBeneficiaries = async () => {
    const response = await api.get("/beneficiaries");
    setBeneficiaries(response.data.beneficiaries);
  };

  // Add beneficiary
  const addBeneficiary = async (form) => {
    await api.post("/beneficiaries", form);
    await refreshBeneficiaries();
  };

  // Update beneficiary
  const updateBeneficiary = async (id, form) => {
    await api.put(`/beneficiaries/${id}`, form);
    await refreshBeneficiaries();
  };

  // Delete beneficiary
  const deleteBeneficiary = async (id) => {
    await api.delete(`/beneficiaries/${id}`);
    await refreshBeneficiaries();
  };

  // Refresh accounts
  const refreshAccounts = async () => {
    const response = await api.get("/accounts/summary");
    setAccounts(response.data.accounts);
  };

  return (
    <BankContext.Provider
      value={{
        accounts,
        beneficiaries,
        loadBankData,
        refreshAccounts,
        refreshBeneficiaries,
        addBeneficiary,
        updateBeneficiary,
        deleteBeneficiary
      }}
    >
      {children}
    </BankContext.Provider>
  );
};

export const useBank = () => useContext(BankContext);
