

import React from 'react';
import { Link, Outlet, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar">
        <Link to="/dashboard" className="brand">
          My Bank
        </Link>

        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/beneficiaries">Beneficiaries</Link>
          <Link to="/transfer">Fund Transfer</Link>
          <Link to="/transactions">Transactions</Link>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      <main className="container">
        <Outlet />
      </main>
    </>
  );
}

export default Navbar;
