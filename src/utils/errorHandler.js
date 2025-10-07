/**
 * Centralized error handling utilities
 */

/**
 * Parse blockchain/ethers errors into user-friendly messages
 */
export const parseBlockchainError = (error) => {
  console.error('Blockchain Error:', error);

  // User rejected transaction
  if (error.code === 4001 || error.code === 'ACTION_REJECTED') {
    return 'Transaction was rejected by user';
  }

  // Insufficient funds
  if (error.code === 'INSUFFICIENT_FUNDS') {
    return 'Insufficient funds for gas fees. Please add ETH to your wallet.';
  }

  // Network errors
  if (error.code === 'NETWORK_ERROR') {
    return 'Network error. Please check your internet connection and try again.';
  }

  // Transaction timeout
  if (error.code === 'TIMEOUT') {
    return 'Transaction timed out. Please try again.';
  }

  // Contract revert errors - try to extract reason
  if (error.reason) {
    return error.reason;
  }

  // Try to extract error from error data
  if (error.error && error.error.message) {
    return error.error.message;
  }

  // Common contract errors
  const errorMessage = error.message || error.toString();
  
  if (errorMessage.includes('DID already registered')) {
    return 'This wallet already has a registered DID';
  }
  
  if (errorMessage.includes('Caller must have a registered DID')) {
    return 'You must register a DID first before performing this action';
  }
  
  if (errorMessage.includes('Caller must be an Issuer')) {
    return 'This action requires Issuer role. Please register as an Issuer.';
  }
  
  if (errorMessage.includes('Caller must be a Holder')) {
    return 'This action requires Holder role. Please register as a Holder.';
  }
  
  if (errorMessage.includes('Schema does not exist')) {
    return 'The specified credential schema does not exist. Please create it first.';
  }
  
  if (errorMessage.includes('Holder must have a registered DID')) {
    return 'The credential holder must have a registered DID';
  }
  
  if (errorMessage.includes('Credential hash already registered')) {
    return 'This credential has already been issued';
  }
  
  if (errorMessage.includes('Only the schema creator can issue')) {
    return 'Only the schema creator can issue credentials of this type';
  }
  
  if (errorMessage.includes('Credential already revoked')) {
    return 'This credential has already been revoked';
  }
  
  if (errorMessage.includes('Only the original issuer can revoke')) {
    return 'Only the original issuer can revoke this credential';
  }

  if (errorMessage.includes('user rejected')) {
    return 'Transaction was rejected by user';
  }

  if (errorMessage.includes('gas required exceeds')) {
    return 'Transaction requires too much gas. Please try with different parameters.';
  }

  if (errorMessage.includes('nonce too low')) {
    return 'Transaction nonce error. Please try again.';
  }

  // Generic fallback
  return errorMessage.length > 200 
    ? 'Transaction failed. Please try again or contact support.' 
    : errorMessage;
};

/**
 * Log error to console and optionally to analytics service
 */
export const logError = (error, context = {}) => {
  console.error('Error occurred:', {
    error,
    context,
    timestamp: new Date().toISOString()
  });

  // In production, you might want to send to error tracking service
  // e.g., Sentry, LogRocket, etc.
  if (process.env.NODE_ENV === 'production' && window.errorTracker) {
    window.errorTracker.captureException(error, { extra: context });
  }
};

/**
 * Async error wrapper for cleaner error handling
 */
export const asyncHandler = (fn) => {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      logError(error, { function: fn.name, args });
      throw error;
    }
  };
};

/**
 * Validate Ethereum address
 */
export const isValidAddress = (address) => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

/**
 * Validate credential hash
 */
export const isValidHash = (hash) => {
  return /^0x[a-fA-F0-9]{64}$/.test(hash);
};

/**
 * Validate JSON string
 */
export const isValidJSON = (str) => {
  try {
    JSON.parse(str);
    return true;
  } catch (e) {
    return false;
  }
};

/**
 * Input validation helper
 */
export const validateInput = {
  address: (addr) => {
    if (!addr) return 'Address is required';
    if (!isValidAddress(addr)) return 'Invalid Ethereum address';
    return null;
  },
  
  hash: (hash) => {
    if (!hash) return 'Hash is required';
    if (!isValidHash(hash)) return 'Invalid hash format';
    return null;
  },
  
  json: (str) => {
    if (!str) return 'Data is required';
    if (!isValidJSON(str)) return 'Invalid JSON format';
    return null;
  },
  
  publicKey: (key) => {
    if (!key) return 'Public key is required';
    if (key.length < 10) return 'Public key too short';
    return null;
  },
  
  schemaName: (name) => {
    if (!name) return 'Schema name is required';
    if (name.length < 3) return 'Schema name must be at least 3 characters';
    if (name.length > 100) return 'Schema name must be less than 100 characters';
    return null;
  },
  
  expiryDays: (days) => {
    if (days === '' || days === null || days === undefined) return null;
    const num = parseInt(days);
    if (isNaN(num)) return 'Expiry must be a number';
    if (num < 0) return 'Expiry cannot be negative';
    if (num > 36500) return 'Expiry cannot exceed 100 years';
    return null;
  }
};

/**
 * Network configuration helper
 */
export const getNetworkName = (chainId) => {
  const networks = {
    1: 'Ethereum Mainnet',
    11155111: 'Sepolia Testnet',
    5: 'Goerli Testnet',
    137: 'Polygon Mainnet',
    80001: 'Mumbai Testnet',
    10: 'Optimism',
    42161: 'Arbitrum One'
  };
  return networks[chainId] || `Unknown Network (${chainId})`;
};

/**
 * Check if user is on correct network
 */
export const checkNetwork = async () => {
  if (!window.ethereum) {
    throw new Error('MetaMask not installed');
  }

  const chainId = await window.ethereum.request({ method: 'eth_chainId' });
  const expectedChainId = process.env.REACT_APP_CHAIN_ID || '11155111'; // Default to Sepolia
  
  if (parseInt(chainId, 16).toString() !== expectedChainId) {
    const networkName = getNetworkName(parseInt(expectedChainId));
    throw new Error(`Please switch to ${networkName} in MetaMask`);
  }

  return true;
};

/**
 * Request network switch
 */
export const switchNetwork = async (chainId) => {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${parseInt(chainId).toString(16)}` }]
    });
    return true;
  } catch (error) {
    if (error.code === 4902) {
      // Network not added to MetaMask
      throw new Error('Please add this network to MetaMask manually');
    }
    throw error;
  }
};

export default {
  parseBlockchainError,
  logError,
  asyncHandler,
  isValidAddress,
  isValidHash,
  isValidJSON,
  validateInput,
  getNetworkName,
  checkNetwork,
  switchNetwork
};

