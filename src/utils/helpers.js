/**
 * Utility helper functions
 */

/**
 * Format address to short version
 */
export const formatAddress = (address, startChars = 6, endChars = 4) => {
  if (!address) return '';
  if (address.length < startChars + endChars) return address;
  return `${address.substring(0, startChars)}...${address.substring(address.length - endChars)}`;
};

/**
 * Format hash to short version
 */
export const formatHash = (hash) => {
  return formatAddress(hash, 10, 8);
};

/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (err) {
      document.body.removeChild(textArea);
      return false;
    }
  }
};

/**
 * Format timestamp to readable date
 */
export const formatDate = (timestamp, includeTime = true) => {
  if (!timestamp || timestamp === 0) return 'Never';
  
  const date = typeof timestamp === 'number' 
    ? new Date(timestamp * 1000) 
    : new Date(timestamp);
  
  if (includeTime) {
    return date.toLocaleString();
  }
  return date.toLocaleDateString();
};

/**
 * Calculate time until expiry
 */
export const getTimeUntilExpiry = (expiryTimestamp) => {
  if (!expiryTimestamp || expiryTimestamp === 0) return 'Never expires';
  
  const now = Date.now() / 1000;
  const expiry = typeof expiryTimestamp === 'number' 
    ? expiryTimestamp 
    : Number(expiryTimestamp);
  
  if (expiry < now) return 'Expired';
  
  const seconds = expiry - now;
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  
  if (days > 30) {
    const months = Math.floor(days / 30);
    return `${months} month${months > 1 ? 's' : ''}`;
  }
  
  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''}`;
  }
  
  return `${hours} hour${hours > 1 ? 's' : ''}`;
};

/**
 * Download data as JSON file
 */
export const downloadJSON = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { 
    type: 'application/json' 
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Parse CSV file
 */
export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        
        const data = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim());
          const obj = {};
          headers.forEach((header, index) => {
            obj[header] = values[index];
          });
          return obj;
        });
        
        resolve(data);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

/**
 * Generate unique ID
 */
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Chunk array into smaller arrays
 */
export const chunk = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * Wait for specified milliseconds
 */
export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Check if credential is expired
 */
export const isCredentialExpired = (expiresAt) => {
  if (!expiresAt || expiresAt === 0) return false;
  const expiry = typeof expiresAt === 'number' ? expiresAt : Number(expiresAt);
  return expiry < Date.now() / 1000;
};

/**
 * Get credential status
 */
export const getCredentialStatus = (credential) => {
  if (credential.isRevoked) return 'revoked';
  if (isCredentialExpired(credential.expiresAt)) return 'expired';
  return 'valid';
};

/**
 * Get status color
 */
export const getStatusColor = (status) => {
  const colors = {
    valid: '#4CAF50',
    expired: '#FF9800',
    revoked: '#F44336',
    pending: '#2196F3'
  };
  return colors[status] || '#9E9E9E';
};

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Validate email
 */
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Generate QR code data URL
 */
export const generateQRCodeURL = (data) => {
  // This would integrate with a QR code library
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(data)}`;
};

/**
 * Local storage helpers with error handling
 */
export const storage = {
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Storage set error:', error);
      return false;
    }
  },
  
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Storage get error:', error);
      return defaultValue;
    }
  },
  
  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Storage remove error:', error);
      return false;
    }
  },
  
  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Storage clear error:', error);
      return false;
    }
  }
};

/**
 * Calculate days between dates
 */
export const daysBetween = (date1, date2) => {
  const oneDay = 24 * 60 * 60 * 1000;
  const firstDate = new Date(date1);
  const secondDate = new Date(date2);
  return Math.round(Math.abs((firstDate - secondDate) / oneDay));
};

/**
 * Get role name from number
 */
export const getRoleName = (roleNumber) => {
  const roles = {
    0: 'None',
    1: 'Issuer',
    2: 'Holder',
    3: 'Verifier'
  };
  return roles[roleNumber] || 'Unknown';
};

/**
 * Get role icon
 */
export const getRoleIcon = (roleNumber) => {
  const icons = {
    0: '❓',
    1: '🏢',
    2: '👤',
    3: '🔍'
  };
  return icons[roleNumber] || '❓';
};

/**
 * Retry async function with exponential backoff
 */
export const retryWithBackoff = async (fn, maxRetries = 3, initialDelay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await sleep(initialDelay * Math.pow(2, i));
    }
  }
};

export default {
  formatAddress,
  formatHash,
  copyToClipboard,
  formatDate,
  getTimeUntilExpiry,
  downloadJSON,
  parseCSV,
  generateId,
  debounce,
  chunk,
  sleep,
  isCredentialExpired,
  getCredentialStatus,
  getStatusColor,
  formatFileSize,
  isValidEmail,
  generateQRCodeURL,
  storage,
  daysBetween,
  getRoleName,
  getRoleIcon,
  retryWithBackoff
};

