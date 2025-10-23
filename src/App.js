import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ethers } from 'ethers';
import './App.css';  

// Components
import Navbar from './components/Navbar';
import Home from './components/Home';
import Issuer from './components/Issuer';
import Holder from './components/Holder';
import Verify from './components/Verify';
import About from './components/About';
import ContractInfo from './components/ContractInfo';

// Registration Components
import IssuerRegistration from './components/registration/IssuerRegistration';
import HolderRegistration from './components/registration/HolderRegistration';

// Profile Components
import IssuerProfile from './components/profile/IssuerProfile';
import HolderProfile from './components/profile/HolderProfile';

// Contract ABI
import { contractABI } from './contractABI';

// Contract Configuration - Uses environment variable
// Set REACT_APP_CONTRACT_ADDRESS in .env file
const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";

// Role enum to match contract
const Role = {
  NONE: 0,
  ISSUER: 1,
  HOLDER: 2,
  VERIFIER: 3
};

function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [userRole, setUserRole] = useState(Role.NONE);
  const [isDIDRegistered, setIsDIDRegistered] = useState(false);

  useEffect(() => {
    checkWalletConnection();
  }, []);

  useEffect(() => {
    if (contract && account) {
      checkUserRole();
    }
  }, [contract, account]);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          await connectWallet();
        }
      } catch (error) {
        console.error('Error checking wallet connection:', error);
      }
    }
  };

  const connectWallet = async () => {
    try {
      const { ethereum } = window;
      if (!ethereum) {
        alert('Please install MetaMask!');
        return;
      }
      
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      setAccount(accounts[0]);

      // Only create contract if address is properly set
      if (contractAddress !== "0x0000000000000000000000000000000000000000") {
        const provider = new ethers.BrowserProvider(ethereum);
        const signer = await provider.getSigner();
        const ssiContract = new ethers.Contract(contractAddress, contractABI, signer);
        setContract(ssiContract);
      }

      // Listen for account changes
      ethereum.on('accountsChanged', async (accounts) => {
        if (accounts.length === 0) {
          setAccount(null);
          setContract(null);
          setUserRole(Role.NONE);
          setIsDIDRegistered(false);
        } else {
          setAccount(accounts[0]);
          // Reconnect contract with new account
          if (contractAddress !== "0x0000000000000000000000000000000000000000") {
            const provider = new ethers.BrowserProvider(ethereum);
            const signer = await provider.getSigner();
            const ssiContract = new ethers.Contract(contractAddress, contractABI, signer);
            setContract(ssiContract);
          }
        }
      });

    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  const checkUserRole = async () => {
    try {
      const did = await contract.getDID(account);
      setIsDIDRegistered(did.exists);
      if (did.exists) {
        setUserRole(Number(did.role));
      } else {
        setUserRole(Role.NONE);
      }
    } catch (error) {
      console.error('Error checking user role:', error);
      setUserRole(Role.NONE);
      setIsDIDRegistered(false);
    }
  };

  const getRoleName = (role) => {
    switch(role) {
      case Role.ISSUER: return 'Issuer';
      case Role.HOLDER: return 'Holder';
      case Role.VERIFIER: return 'Verifier';
      default: return 'None';
    }
  };

  return (
    <Router>
      <div className="App">
        <Navbar 
          account={account} 
          connectWallet={connectWallet}
          userRole={userRole}
          isDIDRegistered={isDIDRegistered}
          getRoleName={getRoleName}
        />
        <main className="main-content">
          {contractAddress === "0x0000000000000000000000000000000000000000" && <ContractInfo />}
          <Routes>
            <Route path="/" element={
              <Home 
                account={account} 
                userRole={userRole}
                isDIDRegistered={isDIDRegistered}
                getRoleName={getRoleName}
              />
            } />
            <Route path="/issuer" element={
              <Issuer 
                contract={contract} 
                account={account}
              />
            } />
            <Route path="/holder" element={
              <Holder 
                contract={contract} 
                account={account}
              />
            } />
            <Route path="/verify" element={
              <Verify 
                contract={contract}
                account={account}
              />
            } />
            <Route path="/register/issuer" element={
              <IssuerRegistration 
                contract={contract}
                account={account}
              />
            } />
            <Route path="/register/holder" element={
              <HolderRegistration 
                contract={contract}
                account={account}
              />
            } />
            <Route path="/profile" element={
              userRole === Role.ISSUER ? (
                <IssuerProfile 
                  contract={contract}
                  account={account}
                />
              ) : userRole === Role.HOLDER ? (
                <HolderProfile 
                  contract={contract}
                  account={account}
                />
              ) : (
                <div className="profile-empty">
                  <div className="empty-state">
                    <h2>🔐 Profile</h2>
                    <p>Please register as an Issuer or Holder to view your profile</p>
                  </div>
                </div>
              )
            } />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        
        <footer className="app-footer">
          <div className="footer-content">
            <p>Enhanced SSI System - Self-Sovereign Identity on Blockchain</p>
            {isDIDRegistered && account && (
              <p className="footer-role">
                Registered as: <strong>{getRoleName(userRole)}</strong> | 
                Address: <strong>{account.substring(0, 6)}...{account.substring(account.length - 4)}</strong>
              </p>
            )}
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
