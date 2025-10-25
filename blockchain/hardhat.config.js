require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      viaIR: true
    }
  },

  networks: {
    hardhat: {
      allowUnlimitedContractSize: false
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
      saveDeployments: true,
    },
    sepolia: {
      url: "https://sepolia.infura.io/v3/98806a1092fd4074abcdac05a0540721",
      accounts: [
        "26f132fd3c22733dcd98332004354ab964b7465e8b3f22a14c91ae2a059e61e3",
        "51d416ad617d4987bc84300ca3b732d518cec589f63ac4aaa0cc1da54a12c82d"
      ],
    },
  },
};
