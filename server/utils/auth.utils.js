const { ethers } = require('ethers');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

exports.generateNonce = () => {
  return crypto.randomBytes(16).toString('hex');
};

exports.generateUsername = (walletAddress) => {
  return `user_${walletAddress.slice(2, 8)}`;
};

exports.verifySignature = (message, signature, walletAddress) => {
  try {
    const recoveredAddress = ethers.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === walletAddress.toLowerCase();
  } catch (error) {
    return false;
  }
};

exports.generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

exports.generateSignMessage = (nonce, walletAddress) => {
  return `Welcome to TicketChain!\n\nSign this message to authenticate your wallet.\n\nWallet: ${walletAddress}\nNonce: ${nonce}\n\nThis request will not trigger a blockchain transaction or cost any gas fees.`;
};
