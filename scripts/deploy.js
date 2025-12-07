const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying Auto-Comply System to Qubic...\n");

  // Deploy RiskEngine
  console.log("📊 Deploying RiskEngine...");
  const RiskEngine = await hre.ethers.getContractFactory("RiskEngine");
  const riskEngine = await RiskEngine.deploy();
  await riskEngine.deployed();
  console.log("✅ RiskEngine deployed to:", riskEngine.address);

  // Deploy WhitelistManager
  console.log("\n👥 Deploying WhitelistManager...");
  const WhitelistManager = await hre.ethers.getContractFactory("WhitelistManager");
  const whitelistManager = await WhitelistManager.deploy();
  await whitelistManager.deployed();
  console.log("✅ WhitelistManager deployed to:", whitelistManager.address);

  // Deploy RegulatorOracle
  console.log("\n🏛️  Deploying RegulatorOracle...");
  const RegulatorOracle = await hre.ethers.getContractFactory("RegulatorOracle");
  const regulatorOracle = await RegulatorOracle.deploy();
  await regulatorOracle.deployed();
  console.log("✅ RegulatorOracle deployed to:", regulatorOracle.address);

  // Deploy AutoComply (main contract)
  console.log("\n🛡️  Deploying AutoComply...");
  const AutoComply = await hre.ethers.getContractFactory("AutoComply");
  const autoComply = await AutoComply.deploy(
    riskEngine.address,
    whitelistManager.address,
    regulatorOracle.address
  );
  await autoComply.deployed();
  console.log("✅ AutoComply deployed to:", autoComply.address);

  // Setup demo data
  console.log("\n🔧 Setting up demo data...");
  
  const [owner, user1, user2, sanctioned] = await hre.ethers.getSigners();
  
  // Add whitelisted entities
  await whitelistManager.addToWhitelist(
    user1.address,
    1, // BASIC verification
    "US",
    hre.ethers.utils.formatBytes32String("kyc-hash-1")
  );
  console.log("✅ Added user1 to whitelist");

  // Add sanctioned entity
  await regulatorOracle.addToSanctionsList(
    sanctioned.address,
    "OFAC Sanctions List"
  );
  console.log("✅ Added sanctioned address");

  console.log("\n" + "=".repeat(60));
  console.log("🎉 DEPLOYMENT COMPLETE!");
  console.log("=".repeat(60));
  console.log("\n📋 Contract Addresses:");
  console.log("   AutoComply:        ", autoComply.address);
  console.log("   RiskEngine:        ", riskEngine.address);
  console.log("   WhitelistManager:  ", whitelistManager.address);
  console.log("   RegulatorOracle:   ", regulatorOracle.address);
  console.log("\n💡 Next Steps:");
  console.log("   1. Run: node scripts/test-tx.js");
  console.log("   2. Open: frontend/index.html");
  console.log("   3. Start monitoring transactions!\n");

  // Save addresses for frontend
  const fs = require('fs');
  const addresses = {
    autoComply: autoComply.address,
    riskEngine: riskEngine.address,
    whitelistManager: whitelistManager.address,
    regulatorOracle: regulatorOracle.address
  };
  fs.writeFileSync('frontend/addresses.json', JSON.stringify(addresses, null, 2));
  console.log("✅ Addresses saved to frontend/addresses.json\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
