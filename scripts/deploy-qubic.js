const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🚀 Deploying Auto-Comply System...\n");
  console.log("=" .repeat(60));

  // Get network info
  const network = await hre.ethers.provider.getNetwork();
  console.log(`📡 Network: ${network.name} (Chain ID: ${network.chainId})`);

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  const balance = await deployer.getBalance();
  
  console.log(`👤 Deployer: ${deployer.address}`);
  console.log(`💰 Balance: ${hre.ethers.utils.formatEther(balance)} ETH`);
  console.log("=" .repeat(60) + "\n");

  // Check balance
  if (balance.eq(0)) {
    console.error("❌ Error: Deployer account has no balance!");
    console.log("\n💡 Get testnet tokens from Qubic faucet:");
    console.log("   https://faucet.qubic-testnet.org\n");
    process.exit(1);
  }

  const deploymentData = {
    network: network.name,
    chainId: network.chainId,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {}
  };

  try {
    // Deploy RiskEngine
    console.log("📊 Deploying RiskEngine...");
    const RiskEngine = await hre.ethers.getContractFactory("RiskEngine");
    const riskEngine = await RiskEngine.deploy();
    await riskEngine.deployed();
    console.log("✅ RiskEngine deployed to:", riskEngine.address);
    console.log("   Transaction:", riskEngine.deployTransaction.hash);
    deploymentData.contracts.riskEngine = {
      address: riskEngine.address,
      txHash: riskEngine.deployTransaction.hash
    };

    // Deploy WhitelistManager
    console.log("\n👥 Deploying WhitelistManager...");
    const WhitelistManager = await hre.ethers.getContractFactory("WhitelistManager");
    const whitelistManager = await WhitelistManager.deploy();
    await whitelistManager.deployed();
    console.log("✅ WhitelistManager deployed to:", whitelistManager.address);
    console.log("   Transaction:", whitelistManager.deployTransaction.hash);
    deploymentData.contracts.whitelistManager = {
      address: whitelistManager.address,
      txHash: whitelistManager.deployTransaction.hash
    };

    // Deploy RegulatorOracle
    console.log("\n🏛️  Deploying RegulatorOracle...");
    const RegulatorOracle = await hre.ethers.getContractFactory("RegulatorOracle");
    const regulatorOracle = await RegulatorOracle.deploy();
    await regulatorOracle.deployed();
    console.log("✅ RegulatorOracle deployed to:", regulatorOracle.address);
    console.log("   Transaction:", regulatorOracle.deployTransaction.hash);
    deploymentData.contracts.regulatorOracle = {
      address: regulatorOracle.address,
      txHash: regulatorOracle.deployTransaction.hash
    };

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
    console.log("   Transaction:", autoComply.deployTransaction.hash);
    deploymentData.contracts.autoComply = {
      address: autoComply.address,
      txHash: autoComply.deployTransaction.hash
    };

    // Setup demo data
    console.log("\n🔧 Setting up demo data...");
    
    const [owner, user1, user2, sanctioned] = await hre.ethers.getSigners();
    
    // Add whitelisted entities
    console.log("   Adding user1 to whitelist...");
    const tx1 = await whitelistManager.addToWhitelist(
      user1.address,
      1, // BASIC verification
      "US",
      hre.ethers.utils.formatBytes32String("kyc-hash-1")
    );
    await tx1.wait();
    console.log("   ✅ User1 whitelisted");

    // Add sanctioned entity
    console.log("   Adding sanctioned address...");
    const tx2 = await regulatorOracle.addToSanctionsList(
      sanctioned.address,
      "OFAC Sanctions List"
    );
    await tx2.wait();
    console.log("   ✅ Sanctioned address added");

    console.log("\n" + "=".repeat(60));
    console.log("🎉 DEPLOYMENT COMPLETE!");
    console.log("=".repeat(60));
    console.log("\n📋 Contract Addresses:");
    console.log("   AutoComply:        ", autoComply.address);
    console.log("   RiskEngine:        ", riskEngine.address);
    console.log("   WhitelistManager:  ", whitelistManager.address);
    console.log("   RegulatorOracle:   ", regulatorOracle.address);
    
    console.log("\n🔗 Explorer Links:");
    const explorerUrl = process.env.QUBIC_EXPLORER_URL || "https://explorer.qubic-testnet.org";
    console.log(`   AutoComply:        ${explorerUrl}/address/${autoComply.address}`);
    console.log(`   RiskEngine:        ${explorerUrl}/address/${riskEngine.address}`);
    console.log(`   WhitelistManager:  ${explorerUrl}/address/${whitelistManager.address}`);
    console.log(`   RegulatorOracle:   ${explorerUrl}/address/${regulatorOracle.address}`);

    // Save deployment data
    const deploymentsDir = path.join(__dirname, "..", "deployments");
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir);
    }

    const deploymentFile = path.join(deploymentsDir, `${network.name}-${Date.now()}.json`);
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentData, null, 2));
    console.log(`\n💾 Deployment data saved to: ${deploymentFile}`);

    // Save addresses for frontend
    const addresses = {
      network: network.name,
      chainId: network.chainId,
      autoComply: autoComply.address,
      riskEngine: riskEngine.address,
      whitelistManager: whitelistManager.address,
      regulatorOracle: regulatorOracle.address,
      explorerUrl: explorerUrl
    };
    
    fs.writeFileSync(
      path.join(__dirname, "..", "frontend", "addresses.json"),
      JSON.stringify(addresses, null, 2)
    );
    console.log("✅ Addresses saved to frontend/addresses.json");

    // Save for Nostromo
    const nostromoConfig = {
      projectId: "autocomply",
      name: "Auto-Comply",
      description: "Real-Time Regulatory Compliance System",
      network: network.name,
      chainId: network.chainId,
      contracts: {
        main: {
          name: "AutoComply",
          address: autoComply.address,
          abi: "artifacts/contracts/AutoComply.sol/AutoComply.json"
        },
        riskEngine: {
          name: "RiskEngine",
          address: riskEngine.address,
          abi: "artifacts/contracts/RiskEngine.sol/RiskEngine.json"
        },
        whitelistManager: {
          name: "WhitelistManager",
          address: whitelistManager.address,
          abi: "artifacts/contracts/WhitelistManager.sol/WhitelistManager.json"
        },
        regulatorOracle: {
          name: "RegulatorOracle",
          address: regulatorOracle.address,
          abi: "artifacts/contracts/RegulatorOracle.sol/RegulatorOracle.json"
        }
      },
      deployer: deployer.address,
      deployedAt: new Date().toISOString()
    };

    const nostromoDir = path.join(__dirname, "..", "nostromo");
    if (!fs.existsSync(nostromoDir)) {
      fs.mkdirSync(nostromoDir);
    }

    fs.writeFileSync(
      path.join(nostromoDir, "project.json"),
      JSON.stringify(nostromoConfig, null, 2)
    );
    console.log("✅ Nostromo configuration saved to nostromo/project.json");

    console.log("\n💡 Next Steps:");
    console.log("   1. Verify contracts: npm run verify");
    console.log("   2. Test transactions: node scripts/test-tx.js");
    console.log("   3. Open dashboard: frontend/index.html\n");

    console.log(`🎊 Your Auto-Comply system is live on ${network.name}!\n`);

  } catch (error) {
    console.error("\n❌ Deployment failed:", error.message);
    console.error("\nFull error:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
