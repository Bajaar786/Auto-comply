const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🔍 Verifying Auto-Comply Contracts on Qubic Explorer...\n");

  // Load deployment data
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  const files = fs.readdirSync(deploymentsDir).filter(f => f.endsWith(".json"));
  
  if (files.length === 0) {
    console.error("❌ No deployment files found!");
    console.log("   Run 'npm run deploy' first\n");
    process.exit(1);
  }

  // Get latest deployment
  const latestFile = files.sort().reverse()[0];
  const deploymentPath = path.join(deploymentsDir, latestFile);
  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));

  console.log(`📄 Using deployment: ${latestFile}`);
  console.log(`📡 Network: ${deployment.network} (Chain ID: ${deployment.chainId})\n`);

  const contracts = deployment.contracts;

  try {
    // Verify RiskEngine
    console.log("🔍 Verifying RiskEngine...");
    try {
      await hre.run("verify:verify", {
        address: contracts.riskEngine.address,
        constructorArguments: []
      });
      console.log("✅ RiskEngine verified");
    } catch (error) {
      if (error.message.includes("Already Verified")) {
        console.log("✅ RiskEngine already verified");
      } else {
        console.log("⚠️  RiskEngine verification failed:", error.message);
      }
    }

    // Verify WhitelistManager
    console.log("\n🔍 Verifying WhitelistManager...");
    try {
      await hre.run("verify:verify", {
        address: contracts.whitelistManager.address,
        constructorArguments: []
      });
      console.log("✅ WhitelistManager verified");
    } catch (error) {
      if (error.message.includes("Already Verified")) {
        console.log("✅ WhitelistManager already verified");
      } else {
        console.log("⚠️  WhitelistManager verification failed:", error.message);
      }
    }

    // Verify RegulatorOracle
    console.log("\n🔍 Verifying RegulatorOracle...");
    try {
      await hre.run("verify:verify", {
        address: contracts.regulatorOracle.address,
        constructorArguments: []
      });
      console.log("✅ RegulatorOracle verified");
    } catch (error) {
      if (error.message.includes("Already Verified")) {
        console.log("✅ RegulatorOracle already verified");
      } else {
        console.log("⚠️  RegulatorOracle verification failed:", error.message);
      }
    }

    // Verify AutoComply
    console.log("\n🔍 Verifying AutoComply...");
    try {
      await hre.run("verify:verify", {
        address: contracts.autoComply.address,
        constructorArguments: [
          contracts.riskEngine.address,
          contracts.whitelistManager.address,
          contracts.regulatorOracle.address
        ]
      });
      console.log("✅ AutoComply verified");
    } catch (error) {
      if (error.message.includes("Already Verified")) {
        console.log("✅ AutoComply already verified");
      } else {
        console.log("⚠️  AutoComply verification failed:", error.message);
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("🎉 VERIFICATION COMPLETE!");
    console.log("=".repeat(60));

    const explorerUrl = process.env.QUBIC_EXPLORER_URL || "https://explorer.qubic-testnet.org";
    console.log("\n🔗 View verified contracts:");
    console.log(`   AutoComply:        ${explorerUrl}/address/${contracts.autoComply.address}#code`);
    console.log(`   RiskEngine:        ${explorerUrl}/address/${contracts.riskEngine.address}#code`);
    console.log(`   WhitelistManager:  ${explorerUrl}/address/${contracts.whitelistManager.address}#code`);
    console.log(`   RegulatorOracle:   ${explorerUrl}/address/${contracts.regulatorOracle.address}#code\n`);

  } catch (error) {
    console.error("\n❌ Verification failed:", error.message);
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
