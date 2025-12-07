const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AutoComply System", function () {
  let autoComply, riskEngine, whitelistManager, regulatorOracle;
  let owner, user1, user2, sanctioned;

  beforeEach(async function () {
    [owner, user1, user2, sanctioned] = await ethers.getSigners();

    // Deploy contracts
    const RiskEngine = await ethers.getContractFactory("RiskEngine");
    riskEngine = await RiskEngine.deploy();

    const WhitelistManager = await ethers.getContractFactory("WhitelistManager");
    whitelistManager = await WhitelistManager.deploy();

    const RegulatorOracle = await ethers.getContractFactory("RegulatorOracle");
    regulatorOracle = await RegulatorOracle.deploy();

    const AutoComply = await ethers.getContractFactory("AutoComply");
    autoComply = await AutoComply.deploy(
      riskEngine.address,
      whitelistManager.address,
      regulatorOracle.address
    );
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await autoComply.owner()).to.equal(owner.address);
    });

    it("Should link all contracts correctly", async function () {
      expect(await autoComply.riskEngine()).to.equal(riskEngine.address);
      expect(await autoComply.whitelistManager()).to.equal(whitelistManager.address);
      expect(await autoComply.regulatorOracle()).to.equal(regulatorOracle.address);
    });
  });

  describe("Transaction Assessment", function () {
    it("Should approve low-risk transactions", async function () {
      const tx = await autoComply.assessTransaction(
        user1.address,
        user2.address,
        ethers.utils.parseEther("1")
      );
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === 'TransactionAssessed');
      
      expect(event.args.status).to.equal(1); // APPROVED
    });

    it("Should block sanctioned entities", async function () {
      await regulatorOracle.addToSanctionsList(sanctioned.address, "Test sanction");
      
      const tx = await autoComply.assessTransaction(
        sanctioned.address,
        user1.address,
        ethers.utils.parseEther("1")
      );
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === 'TransactionAssessed');
      
      expect(event.args.status).to.equal(2); // BLOCKED
      expect(await autoComply.frozenAccounts(sanctioned.address)).to.be.true;
    });

    it("Should calculate risk scores correctly", async function () {
      const tx = await autoComply.assessTransaction(
        user1.address,
        user2.address,
        ethers.utils.parseEther("100")
      );
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === 'TransactionAssessed');
      
      expect(event.args.riskScore).to.be.gt(0);
      expect(event.args.riskScore).to.be.lte(100);
    });

    it("Should track transaction history", async function () {
      await autoComply.assessTransaction(
        user1.address,
        user2.address,
        ethers.utils.parseEther("1")
      );
      
      const userTxs = await autoComply.getUserTransactions(user1.address);
      expect(userTxs.length).to.equal(1);
    });
  });

  describe("Risk Engine", function () {
    it("Should detect high-frequency patterns", async function () {
      for (let i = 0; i < 5; i++) {
        await autoComply.assessTransaction(
          user1.address,
          user2.address,
          ethers.utils.parseEther("1")
        );
      }
      
      const profile = await riskEngine.getAddressProfile(user1.address);
      expect(profile.totalTransactions).to.equal(5);
    });

    it("Should increase risk for large amounts", async function () {
      const tx1 = await autoComply.assessTransaction(
        user1.address,
        user2.address,
        ethers.utils.parseEther("1")
      );
      const receipt1 = await tx1.wait();
      const event1 = receipt1.events.find(e => e.event === 'TransactionAssessed');
      const lowRisk = event1.args.riskScore;

      const tx2 = await autoComply.assessTransaction(
        user2.address,
        user1.address,
        ethers.utils.parseEther("500")
      );
      const receipt2 = await tx2.wait();
      const event2 = receipt2.events.find(e => e.event === 'TransactionAssessed');
      const highRisk = event2.args.riskScore;

      expect(highRisk).to.be.gt(lowRisk);
    });
  });

  describe("Whitelist Management", function () {
    it("Should add entities to whitelist", async function () {
      await whitelistManager.addToWhitelist(
        user1.address,
        1,
        "US",
        ethers.utils.formatBytes32String("kyc-1")
      );
      
      expect(await whitelistManager.isWhitelisted(user1.address)).to.be.true;
    });

    it("Should remove entities from whitelist", async function () {
      await whitelistManager.addToWhitelist(
        user1.address,
        1,
        "US",
        ethers.utils.formatBytes32String("kyc-1")
      );
      await whitelistManager.removeFromWhitelist(user1.address);
      
      expect(await whitelistManager.isWhitelisted(user1.address)).to.be.false;
    });
  });

  describe("Regulator Oracle", function () {
    it("Should file suspicious activity reports", async function () {
      await regulatorOracle.reportSuspiciousActivity(1, 85);
      const report = await regulatorOracle.getReport(0);
      
      expect(report.txId).to.equal(1);
      expect(report.riskScore).to.equal(85);
      expect(report.reviewed).to.be.false;
    });

    it("Should track sanctioned addresses", async function () {
      await regulatorOracle.addToSanctionsList(sanctioned.address, "Test");
      expect(await regulatorOracle.isSanctioned(sanctioned.address)).to.be.true;
    });
  });

  describe("Statistics", function () {
    it("Should track system statistics", async function () {
      await autoComply.assessTransaction(
        user1.address,
        user2.address,
        ethers.utils.parseEther("1")
      );
      
      const stats = await autoComply.getStats();
      expect(stats.total).to.equal(1);
    });
  });
});
