const hre = require("hardhat");
const { ethers, artifacts, network } = hre;
const fs = require("fs");
const path = require("path");
require("dotenv").config();

function ensureDir(dir) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function writeABI(name) {
    const art = await artifacts.readArtifact(name);
    ensureDir("abis");
    fs.writeFileSync(path.join("abis", `${name}.json`), JSON.stringify(art.abi, null, 2));
}

async function main() {
    const [deployer] = await ethers.getSigners();
    console.log(`\nNetwork : ${network.name}`);
    console.log(`Deployer: ${deployer.address}`);

    const pf = Number(process.env.DEFAULT_PLATFORM_FEE_BPS ?? "500");
    const rf = Number(process.env.DEFAULT_RESALE_FEE_BPS ?? "500");

    // 1) EventDeployer
    const EventDeployer = await ethers.getContractFactory("EventDeployer");
    const eventDeployer = await EventDeployer.deploy();
    await eventDeployer.waitForDeployment();
    const eventDeployerAddr = await eventDeployer.getAddress();
    console.log(`EventDeployer: ${eventDeployerAddr}`);

    // 2) EventFactory  (!!! pass eventDeployerAddr as 3rd arg)
    const EventFactory = await ethers.getContractFactory("EventFactory");
    const factory = await EventFactory.deploy(pf, rf, eventDeployerAddr);
    await factory.waitForDeployment();
    const factoryAddr = await factory.getAddress();
    console.log(`EventFactory : ${factoryAddr}`);

    // 3) AuctionHouse
    const AuctionHouse = await ethers.getContractFactory("AuctionHouse");
    const ah = await AuctionHouse.deploy();
    await ah.waitForDeployment();
    const auctionHouseAddr = await ah.getAddress();
    console.log(`AuctionHouse : ${auctionHouseAddr}`);

    // 4) Wire auction house on factory (so future events get AH in constructor)
    const tx = await factory.setAuctionHouse(auctionHouseAddr);
    await tx.wait();
    console.log(`Factory.setAuctionHouse → ${auctionHouseAddr}`);

    // 5) Save addresses
    ensureDir("deployments");
    const outPath = path.join("deployments", `${network.name}.json`);
    const payload = {
        network: network.name,
        deployer: deployer.address,
        EventDeployer: eventDeployerAddr,
        EventFactory: factoryAddr,
        AuctionHouse: auctionHouseAddr,
        timestamp: new Date().toISOString()
    };
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
    console.log(`\nSaved → ${outPath}`);

    // 6) ABIs
    await writeABI("EventFactory");
    await writeABI("EventContract");
    await writeABI("EventDeployer");
    await writeABI("AuctionHouse");
    console.log(`ABIs  → ./abis/{EventFactory,EventContract,EventDeployer,AuctionHouse}.json\n`);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
