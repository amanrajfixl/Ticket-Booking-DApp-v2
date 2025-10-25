import type { Address } from "viem";

// Deployed contract addresses on Sepolia testnet
export const CONTRACTS = {
  EVENT_FACTORY: "0x05126EfdDF02325f0e2291D281A390c53Ba61A0E" as Address,
  EVENT_DEPLOYER: "0x4FDA7E7419b66f9876Bb53fbCa6AC44109801996" as Address,
  AUCTION_HOUSE: "0x2Ca92C2DB08b6b71611638ceB0785Ed5851314a1" as Address,
  DEPLOYER: "0x541C2a4304dB6015E8B3740150Eacab7B1486F95" as Address,
  CHAIN_ID: 11155111, 
  NETWORK: "sepolia" as const,
} as const;

// Contract ABIs
export { default as EventFactoryABI } from "@/contracts/EventFactory.json";
export { default as EventContractABI } from "@/contracts/EventContract.json";
export { default as EventDeployerABI } from "@/contracts/EventDeployer.json";
export { default as AuctionHouseABI } from "@/contracts/AuctionHouse.json";
