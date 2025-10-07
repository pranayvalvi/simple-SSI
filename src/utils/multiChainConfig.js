/**
 * Multi-Chain Configuration for L2 Deployment
 * Supports Ethereum, Polygon, Optimism, Arbitrum
 */

export const NETWORKS = {
  // Ethereum Mainnet
  ethereum: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
    blockExplorer: 'https://etherscan.io',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18
    },
    gasPrice: 'high', // Expensive
    icon: '⟠'
  },

  // Ethereum Testnet - Sepolia
  sepolia: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    rpcUrl: 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
    blockExplorer: 'https://sepolia.etherscan.io',
    nativeCurrency: {
      name: 'Sepolia Ether',
      symbol: 'ETH',
      decimals: 18
    },
    gasPrice: 'free', // Testnet
    icon: '⟠',
    faucet: 'https://sepoliafaucet.com'
  },

  // Polygon (MATIC) - L2
  polygon: {
    chainId: 137,
    name: 'Polygon Mainnet',
    rpcUrl: 'https://polygon-rpc.com',
    blockExplorer: 'https://polygonscan.com',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18
    },
    gasPrice: 'very-low', // 99% cheaper than Ethereum
    icon: '⬡',
    bridge: 'https://wallet.polygon.technology/bridge'
  },

  // Polygon Mumbai - Testnet
  mumbai: {
    chainId: 80001,
    name: 'Mumbai Testnet',
    rpcUrl: 'https://rpc-mumbai.maticvigil.com',
    blockExplorer: 'https://mumbai.polygonscan.com',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18
    },
    gasPrice: 'free',
    icon: '⬡',
    faucet: 'https://faucet.polygon.technology'
  },

  // Optimism - L2 Optimistic Rollup
  optimism: {
    chainId: 10,
    name: 'Optimism',
    rpcUrl: 'https://mainnet.optimism.io',
    blockExplorer: 'https://optimistic.etherscan.io',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18
    },
    gasPrice: 'low',
    icon: '🔴',
    bridge: 'https://app.optimism.io/bridge'
  },

  // Arbitrum - L2 Optimistic Rollup
  arbitrum: {
    chainId: 42161,
    name: 'Arbitrum One',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    blockExplorer: 'https://arbiscan.io',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18
    },
    gasPrice: 'low',
    icon: '🔵',
    bridge: 'https://bridge.arbitrum.io'
  }
};

/**
 * Get network by chain ID
 */
export function getNetworkByChainId(chainId) {
  return Object.values(NETWORKS).find(network => network.chainId === chainId);
}

/**
 * Get recommended network (cheapest gas)
 */
export function getRecommendedNetwork() {
  return NETWORKS.mumbai; // For testing
  // return NETWORKS.polygon; // For production
}

/**
 * Switch network in MetaMask
 */
export async function switchNetwork(networkKey) {
  const network = NETWORKS[networkKey];
  if (!network) {
    throw new Error('Network not found');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${network.chainId.toString(16)}` }]
    });
    return true;
  } catch (error) {
    // Network not added, try adding it
    if (error.code === 4902) {
      return await addNetwork(networkKey);
    }
    throw error;
  }
}

/**
 * Add network to MetaMask
 */
export async function addNetwork(networkKey) {
  const network = NETWORKS[networkKey];
  if (!network) {
    throw new Error('Network not found');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: `0x${network.chainId.toString(16)}`,
        chainName: network.name,
        rpcUrls: [network.rpcUrl],
        nativeCurrency: network.nativeCurrency,
        blockExplorerUrls: [network.blockExplorer]
      }]
    });
    return true;
  } catch (error) {
    console.error('Failed to add network:', error);
    throw error;
  }
}

/**
 * Get current network
 */
export async function getCurrentNetwork() {
  if (!window.ethereum) {
    return null;
  }

  const chainId = await window.ethereum.request({ method: 'eth_chainId' });
  return getNetworkByChainId(parseInt(chainId, 16));
}

/**
 * Contract addresses for each network
 * Update after deploying to each chain
 */
export const CONTRACT_ADDRESSES = {
  sepolia: process.env.REACT_APP_CONTRACT_ADDRESS_SEPOLIA || '',
  mumbai: process.env.REACT_APP_CONTRACT_ADDRESS_MUMBAI || '',
  polygon: process.env.REACT_APP_CONTRACT_ADDRESS_POLYGON || '',
  optimism: process.env.REACT_APP_CONTRACT_ADDRESS_OPTIMISM || '',
  arbitrum: process.env.REACT_APP_CONTRACT_ADDRESS_ARBITRUM || ''
};

/**
 * Get contract address for current network
 */
export function getContractAddress(networkKey) {
  return CONTRACT_ADDRESSES[networkKey] || process.env.REACT_APP_CONTRACT_ADDRESS;
}

export default {
  NETWORKS,
  getNetworkByChainId,
  getRecommendedNetwork,
  switchNetwork,
  addNetwork,
  getCurrentNetwork,
  getContractAddress
};

