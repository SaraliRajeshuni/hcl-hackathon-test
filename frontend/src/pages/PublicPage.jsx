
import React from 'react';
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function PublicPage() {
  const [bank, setBank] = useState(null);
  const [privacy, setPrivacy] = useState(null);

  useEffect(() => {
    const loadPublicData = async () => {
      try {
        const [bankResponse, privacyResponse] =
          await Promise.all([
            api.get("/public/info"),
            api.get("/public/privacy-policy")
          ]);

        setBank(bankResponse.data);
        setPrivacy(privacyResponse.data);

      } catch (error) {
        console.error("Unable to load public information");
      }
    };

    loadPublicData();
  }, []);

  return (
    <div className="public-page">
      <nav className="navbar">
        <h2>My Bank</h2>

        <div className="nav-links">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </nav>

      <section className="hero">
        <h1>Welcome to My Bank</h1>

        <p>
          Simple and convenient online banking.
          Manage your accounts, beneficiaries and transfers.
        </p>

        <Link to="/login" className="primary-link">
          Get Started
        </Link>
      </section>

      <section className="public-content">
        <h2>{bank?.bankName || "My Bank"}</h2>

        <p>{bank?.description}</p>

        <h3>Our Banking Services</h3>

        <ul>
          {bank?.services?.map((service) => (
            <li key={service}>{service}</li>
          ))}
        </ul>

        <h3>{privacy?.title || "Privacy Policy"}</h3>

        <ul>
          {privacy?.policies?.map((policy, index) => (
            <li key={index}>{policy}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default PublicPage;
