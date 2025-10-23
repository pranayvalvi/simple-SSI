import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ account, connectWallet, userRole, isDIDRegistered, getRoleName }) {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          🔐 BlockID
        </Link>
        
        <div className="nav-menu">
          <Link to="/" className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}>
            Home
          </Link>
          <Link to="/issuer" className={location.pathname === '/issuer' ? 'nav-link active' : 'nav-link'}>
            🏢 Issuer
          </Link>
          <Link to="/holder" className={location.pathname === '/holder' ? 'nav-link active' : 'nav-link'}>
            👤 Holder
          </Link>
          <Link to="/verify" className={location.pathname === '/verify' ? 'nav-link active' : 'nav-link'}>
            🔍 Verify
          </Link>
          <Link to="/profile" className={location.pathname === '/profile' ? 'nav-link active' : 'nav-link'}>
            👤 Profile
          </Link>
          <Link to="/about" className={location.pathname === '/about' ? 'nav-link active' : 'nav-link'}>
            About
          </Link>
        </div>

        <div className="nav-wallet">
          {account ? (
            <div className="wallet-info">
              {isDIDRegistered && (
                <span className="role-badge">
                  {getRoleName(userRole)}
                </span>
              )}
              <span className="wallet-address">
                {`${account.substring(0, 6)}...${account.substring(account.length - 4)}`}
              </span>
              <div className="status-dot"></div>
            </div>
          ) : (
            <button onClick={connectWallet} className="connect-btn">
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;