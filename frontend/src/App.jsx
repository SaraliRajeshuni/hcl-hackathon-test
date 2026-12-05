
import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import PublicPage from "./pages/PublicPage";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AccountDetails from "./pages/AccountDetails";
import Beneficiaries from "./pages/Beneficiaries";
import FundTransfer from "./pages/FundTransfer";
import Transactions from "./pages/Transactions";

import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicPage />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Navbar />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/account/:accountNumber"
              element={<AccountDetails />}
            />
            <Route
              path="/beneficiaries"
              element={<Beneficiaries />}
            />
            <Route
              path="/transfer"
              element={<FundTransfer />}
            />
            <Route
              path="/transactions"
              element={<Transactions />}
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
