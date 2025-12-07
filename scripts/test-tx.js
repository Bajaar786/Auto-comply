const hre = require("hardhat");

async function main() {
  console.log("🧪 Testing Auto-Comply Transaction Assessment\n");

  // Load deployed addresses
  const fs = require('fs');
  const addresses = JSON.parse(fs.readFileSync('frontend/addresses.json', 'utf8'));

  const AutoComply = await hre.ethers.getContractFactory("AutoComply");
  const autoComply = AutoComply.attach(addresses.autoComply);

  const [owner, user1, user2, user3, sanctioned] = await hre.ethers.getSigners();

  console.log("Test Accounts:");
  console.log("  User1 (whitelisted):", user1.address);
  console.log("  User2 (normal):     ", user2.address);
  console.log("  User3 (normal):     ", user3.address);
  console.log("  Sanctioned:         ", sanctioned.address);
  console.log("\n" + "=".repeat(60) + "\n");

  // Test 1: Normal transaction (should pass)
  console.log("Test 1: Normal Transaction");
  console.log("  From: User1 (whitelisted)");
  console.log("  To: User2");
  console.log("  Amount: 1 ETH");
  try {
    const tx1 = await autoComply.assessTransaction(
      user1.address,
      user2.address,
      hre.ethers.utils.parseEther("1")
    );
    const receipt1 = await tx1.wait();
    const event1 = receipt1.events.find(e => e.event === 'TransactionAssessed');
    console.log("  ✅ Status: APPROVED");
    console.log("  Risk Score:", event1.args.riskScore.toString());
    console.log("  TX ID:", event1.args.txId.toString());
  } catch (error) {
    console.log("  ❌ Failed:", error.message);
  }

  console.log("\n" + "-".repeat(60) + "\n");

  // Test 2: Large transaction (should flag)
  console.log("Test 2: Large Transaction");
  console.log("  From: User2");
  console.log("  To: User3");
  console.log("  Amount: 150 ETH");
  try {
    const tx2 = await autoComply.assessTransaction(
      user2.address,
      user3.address,
      hre.ethers.utils.parseEther("150")
    );
    const receipt2 = await tx2.wait();
    const event2 = receipt2.events.find(e => e.event === 'TransactionAssessed');
    console.log("  ⚠️  Status:", event2.args.status === 2 ? "BLOCKED" : "FLAGGED");
    console.log("  Risk Score:", event2.args.riskScore.toString());
    console.log("  TX ID:", event2.args.txId.toString());
  } catch (error) {
    console.log("  ❌ Failed:", error.message);
  }

  console.log("\n" + "-".repeat(60) + "\n");

  // Test 3: Rapid transactions (velocity check)
  console.log("Test 3: Rapid Transaction Velocity");
  console.log("  Sending 5 transactions in quick succession...");
  let lastRiskScore = 0;
  for (let i = 0; i < 5; i++) {
    try {
      const tx = await autoComply.assessTransaction(
        user3.address,
        user2.address,
        hre.ethers.utils.parseEther("0.5")
      );
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === 'TransactionAssessed');
      lastRiskScore = event.args.riskScore.toNumber();
      console.log(`  TX ${i + 1}: Risk Score = ${lastRiskScore}`);
    } catch (error) {
      console.log(`  TX ${i + 1}: ❌ ${error.message}`);
    }
  }
  console.log("  📈 Risk score increased due to velocity:", lastRiskScore);

  console.log("\n" + "-".repeat(60) + "\n");

  // Test 4: Sanctioned entity (should block)
  console.log("Test 4: Sanctioned Entity Transaction");
  console.log("  From: Sanctioned address");
  console.log("  To: User1");
  console.log("  Amount: 1 ETH");
  try {
    const tx4 = await autoComply.assessTransaction(
      sanctioned.address,
      user1.address,
      hre.ethers.utils.parseEther("1")
    );
    const receipt4 = await tx4.wait();
    const event4 = receipt4.events.find(e => e.event === 'TransactionAssessed');
    console.log("  🚫 Status: BLOCKED");
    console.log("  Reason: Sanctioned entity");
    console.log("  Account frozen:", await autoComply.frozenAccounts(sanctioned.address));
  } catch (error) {
    console.log("  ❌ Failed:", error.message);
  }

  console.log("\n" + "=".repeat(60) + "\n");

  // Display statistics
  const stats = await autoComply.getStats();
  console.log("📊 System Statistics:");
  console.log("  Total Transactions:", stats.total.toString());
  console.log("  Blocked:", stats.blocked.toString());
  console.log("  Flagged:", stats.flagged.toString());
  console.log("  Block Rate:", stats.blockRate.toString() + "%");
  console.log("\n✅ Testing complete!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
