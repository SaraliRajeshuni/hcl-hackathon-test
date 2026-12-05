
import React, {
  createContext,
  useContext,
  useState,
  useCallback
} from "react";

import api from "../services/api";

const BankContext = createContext();

export const BankProvider = ({ children }) => {
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);

  const loadBankData = useCallback(async () => {
    try {
      const [
        accountResponse,
        beneficiaryResponse
      ] = await Promise.all([
        api.get("/accounts/summary"),
        api.get("/beneficiaries")
      ]);

      setAccounts(accountResponse.data.accounts);
      setBeneficiaries(
        beneficiaryResponse.data.beneficiaries
      );

    } catch (error) {
      console.error(
        "Unable to load banking information",
        error
      );
      throw error;
    }
  }, []);

  const refreshBeneficiaries = async () => {
    const response = await api.get("/beneficiaries");
    setBeneficiaries(response.data.beneficiaries);
  };

  const addBeneficiary = async (form) => {
    await api.post("/beneficiaries", form);
    await refreshBeneficiaries();
  };

  const updateBeneficiary = async (id, form) => {
    await api.put(`/beneficiaries/${id}`, form);
    await refreshBeneficiaries();
  };

  const deleteBeneficiary = async (id) => {
    await api.delete(`/beneficiaries/${id}`);
    await refreshBeneficiaries();
  };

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
