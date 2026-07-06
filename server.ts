import express from "express";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { User, Transaction, Packet, Block, SystemStats, PacketJourneyStep } from "./src/types.js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI Assistant will run in simulated response mode.");
}

// In-Memory Database State
let users: User[] = [
  { user_id: "usr_alice", name: "Alice Vance (Victim)", email: "alice@securepay.net", balance: 75000, role: "victim", isFlagged: false },
  { user_id: "usr_bob", name: "Bob Trader", email: "bob.trader@gmail.com", balance: 15000, role: "user", isFlagged: false },
  { user_id: "usr_carol", name: "Carol Gupta", email: "carol.g@fintech.org", balance: 22000, role: "user", isFlagged: false },
  { user_id: "usr_scam1", name: "Scam Wallet v1 (Flagged)", email: "scammer.alpha@shadow.net", balance: 1200, role: "scammer", isFlagged: true },
  { user_id: "usr_scam2", name: "Fake Merchant Shell", email: "support@merchant-verify.com", balance: 0, role: "scammer", isFlagged: true },
  { user_id: "usr_offshore", name: "Offshore Shadow Wallet", email: "island-escrow@private.ch", balance: 0, role: "scammer", isFlagged: true }
];

let transactions: Transaction[] = [];
let packets: Packet[] = [];
let blockchain: Block[] = [];
let activeAlerts: { id: string; timestamp: string; message: string; severity: "Low" | "Medium" | "High"; transaction_id?: string; packet_id?: string }[] = [];

// Helper to generate SHA-256 hashes
function calculateHash(index: number, timestamp: string, packet_id: string, action: string, details: string, previous_hash: string, nonce: number): string {
  const data = `${index}${timestamp}${packet_id}${action}${details}${previous_hash}${nonce}`;
  return crypto.createHash("sha256").update(data).digest("hex");
}

// Helper to append a block to our mock blockchain ledger
function addBlockchainBlock(packet_id: string, action: string, details: string) {
  const index = blockchain.length;
  const timestamp = new Date().toISOString();
  const previous_hash = index > 0 ? blockchain[index - 1].hash : "0000000000000000000000000000000000000000000000000000000000000000";
  let nonce = 0;
  let hash = calculateHash(index, timestamp, packet_id, action, details, previous_hash, nonce);
  
  // Simple proof of work simulation (must start with "0")
  while (!hash.startsWith("0") && nonce < 1000) {
    nonce++;
    hash = calculateHash(index, timestamp, packet_id, action, details, previous_hash, nonce);
  }

  const block: Block = {
    index,
    timestamp,
    packet_id,
    action,
    details,
    previous_hash,
    hash,
    nonce
  };
  blockchain.push(block);
  return block;
}

// Mock Geo-locations and Device fingerprints for packetization
const CITIES = [
  { city: "Mumbai", country: "India", region: "MH-IN", lat: 19.076, lon: 72.877 },
  { city: "Bangalore", country: "India", region: "KA-IN", lat: 12.971, lon: 77.594 },
  { city: "New Delhi", country: "India", region: "DL-IN", lat: 28.613, lon: 77.209 },
  { city: "Lagos", country: "Nigeria", region: "LA-NG", lat: 6.524, lon: 3.379 },
  { city: "Geneva", country: "Switzerland", region: "GE-CH", lat: 46.204, lon: 6.143 },
  { city: "Kyiv", country: "Ukraine", region: "KV-UA", lat: 50.450, lon: 30.523 },
  { city: "Singapore", country: "Singapore", region: "SG", lat: 1.352, lon: 103.819 }
];

const DEVICES = [
  "iPhone 15 Pro Max (iOS 17.4)",
  "Samsung Galaxy S24 Ultra (Android 14)",
  "MacBook Pro M3 Max (macOS 14.2)",
  "Windows PC (Firefox 122 - VPN Node)",
  "Linux Kernel 6.1 (Automated Curl Script)"
];

function getRandomLocation(role: string) {
  // Scammers use more suspicious location entries
  if (role === "scammer") {
    const suspectCities = CITIES.filter(c => ["Lagos", "Geneva", "Kyiv"].includes(c.city));
    return suspectCities[Math.floor(Math.random() * suspectCities.length)];
  }
  const regularCities = CITIES.filter(c => ["Mumbai", "Bangalore", "New Delhi", "Singapore"].includes(c.city));
  return regularCities[Math.floor(Math.random() * regularCities.length)];
}

function getRandomIP() {
  return `${Math.floor(Math.random() * 254) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`;
}

// Seed Initial System State
function seedDatabase() {
  const now = new Date();
  
  // 1. A perfectly normal transaction (Alice -> Bob, 8500 INR)
  const tx1_id = "TX_829471";
  const tx1_timestamp = new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(); // 4 hours ago
  
  const tx1: Transaction = {
    transaction_id: tx1_id,
    sender_id: "usr_alice",
    sender_name: "Alice Vance (Victim)",
    receiver_id: "usr_bob",
    receiver_name: "Bob Trader",
    amount: 8500,
    timestamp: tx1_timestamp,
    risk_score: 12,
    status: "completed",
    risk_factors: ["Standard residential IP address verified"],
    packet_count: 5
  };
  transactions.push(tx1);

  // Generate packets for tx1
  for (let i = 0; i < 5; i++) {
    const pkt_id = `PKT-A${100 + i}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const location = CITIES[0]; // Mumbai
    const ip = "103.241.12.98";
    const device = DEVICES[0]; // iPhone

    const pkt: Packet = {
      packet_id: pkt_id,
      packet_value: 1700,
      owner_id: "usr_bob",
      owner_name: "Bob Trader",
      location: `${location.city}, ${location.country}`,
      ip,
      device,
      journey: [
        {
          timestamp: tx1_timestamp,
          action: "Packet Generated (Alice Vance Account)",
          from_name: "Alice Vance (Victim)",
          to_name: "Bob Trader",
          location: "Mumbai, India",
          ip,
          device,
          risk_score: 12
        }
      ],
      security_status: "safe",
      transaction_id: tx1_id
    };
    packets.push(pkt);
    addBlockchainBlock(pkt_id, "Genesis", `Minted packet of value ₹1,700 for Alice Vance.`);
    addBlockchainBlock(pkt_id, "Transfer", `Transferred ₹1,700 to Bob Trader.`);
  }

  // 2. A high-risk, suspicious scam chain (Alice -> Scam Wallet -> Fake Merchant -> Offshore Shadow Wallet)
  const tx2_id = "TX_993012";
  const tx2_timestamp = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(); // 2 hours ago
  
  const tx2: Transaction = {
    transaction_id: tx2_id,
    sender_id: "usr_alice",
    sender_name: "Alice Vance (Victim)",
    receiver_id: "usr_scam1",
    receiver_name: "Scam Wallet v1 (Flagged)",
    amount: 30000,
    timestamp: tx2_timestamp,
    risk_score: 88,
    status: "completed",
    risk_factors: [
      "Destination wallet is blacklisted by national cybersecurity alert index",
      "Abnormal rapid transaction size from primary account",
      "Route correlates with known phishing campaign signatures"
    ],
    packet_count: 10
  };
  transactions.push(tx2);

  // Generate packets for tx2
  for (let i = 0; i < 10; i++) {
    const pkt_id = `PKT-F${200 + i}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const initialIp = "103.241.12.98"; // Alice's Mumbai IP
    const scamIp = getRandomIP(); // Scammer's IP
    const location1 = CITIES[0]; // Mumbai
    const location2 = getRandomLocation("scammer"); // Kyiv or Lagos or Geneva

    const pkt: Packet = {
      packet_id: pkt_id,
      packet_value: 3000,
      owner_id: "usr_scam1",
      owner_name: "Scam Wallet v1 (Flagged)",
      location: `${location2.city}, ${location2.country}`,
      ip: scamIp,
      device: DEVICES[3], // Windows VPN Node
      journey: [
        {
          timestamp: tx2_timestamp,
          action: "Packet Generated (Alice Vance Account)",
          from_name: "Alice Vance (Victim)",
          to_name: "Scam Wallet v1 (Flagged)",
          location: `${location1.city}, ${location1.country}`,
          ip: initialIp,
          device: DEVICES[0],
          risk_score: 12
        },
        {
          timestamp: new Date(now.getTime() - 110 * 60 * 1000).toISOString(), // 110 mins ago
          action: "Transferred & Segmented",
          from_name: "Alice Vance (Victim)",
          to_name: "Scam Wallet v1 (Flagged)",
          location: `${location2.city}, ${location2.country}`,
          ip: scamIp,
          device: DEVICES[3],
          risk_score: 88
        }
      ],
      security_status: "suspicious",
      transaction_id: tx2_id
    };
    packets.push(pkt);
    addBlockchainBlock(pkt_id, "Genesis", `Minted packet of value ₹3,000 for Alice Vance.`);
    addBlockchainBlock(pkt_id, "Flagged", `Transferred ₹3,000 to Flagged Scam Wallet v1. Marked suspicious.`);

    // Simulate multi-hop forward! Scammer splits and forwards half of the packets to Fake Merchant Shell
    if (i < 5) {
      pkt.owner_id = "usr_scam2";
      pkt.owner_name = "Fake Merchant Shell";
      const merchantIp = getRandomIP();
      const location3 = CITIES[3]; // Lagos
      pkt.journey.push({
        timestamp: new Date(now.getTime() - 80 * 60 * 1000).toISOString(), // 80 mins ago
        action: "Forwarded (Hop 2)",
        from_name: "Scam Wallet v1 (Flagged)",
        to_name: "Fake Merchant Shell",
        location: `${location3.city}, ${location3.country}`,
        ip: merchantIp,
        device: DEVICES[4], // automated shell script
        risk_score: 95
      });
      addBlockchainBlock(pkt_id, "Forward", `Forwarded packet from Scam Wallet to Fake Merchant Shell.`);

      // Forward again to offshore wallet for 3 of them!
      if (i < 3) {
        pkt.owner_id = "usr_offshore";
        pkt.owner_name = "Offshore Shadow Wallet";
        const offshoreIp = getRandomIP();
        const location4 = CITIES[4]; // Geneva
        pkt.journey.push({
          timestamp: new Date(now.getTime() - 50 * 60 * 1000).toISOString(), // 50 mins ago
          action: "Layered Offshore (Hop 3)",
          from_name: "Fake Merchant Shell",
          to_name: "Offshore Shadow Wallet",
          location: `${location4.city}, ${location4.country}`,
          ip: offshoreIp,
          device: DEVICES[4],
          risk_score: 99
        });
        addBlockchainBlock(pkt_id, "Layering", `Escaped to Offshore Shadow Wallet in Geneva.`);
      }
    }
  }

  // Create some initial alerts
  activeAlerts.push({
    id: "AL_101",
    timestamp: tx2_timestamp,
    message: "High-Risk Transaction Detected: Alice Vance transferred ₹30,000 to blacklisted Scam Wallet v1.",
    severity: "High",
    transaction_id: tx2_id
  });

  activeAlerts.push({
    id: "AL_102",
    timestamp: new Date(now.getTime() - 80 * 60 * 1000).toISOString(),
    message: "Money Laundering Alert: Packet series PKT-F200-F204 routed through Fake Merchant Shell in Lagos, Nigeria.",
    severity: "High",
    packet_id: "PKT-F200"
  });
}

seedDatabase();

// Calculate Analytics and Statistics
function getSystemStats(): SystemStats {
  const totalTransactions = transactions.length;
  const totalVolume = transactions.reduce((acc, tx) => acc + tx.amount, 0);
  
  const sumRisk = transactions.reduce((acc, tx) => acc + tx.risk_score, 0);
  const averageRiskScore = totalTransactions > 0 ? Math.round(sumRisk / totalTransactions) : 0;
  
  const frozenPacketsValue = packets
    .filter(p => p.security_status === "frozen")
    .reduce((acc, p) => acc + p.packet_value, 0);

  const activeAlertsCount = activeAlerts.length;
  const packetCount = packets.length;

  const riskBreakdown = {
    safe: transactions.filter(t => t.risk_score <= 30).length,
    medium: transactions.filter(t => t.risk_score > 30 && t.risk_score <= 70).length,
    high: transactions.filter(t => t.risk_score > 70).length,
  };

  // Geographic threat map markers (percentage coordinates relative to a clean pixel-canvas layout)
  const geographicThreats = [
    { city: "Geneva", country: "Switzerland", riskLevel: "High" as const, alertCount: 4, coords: { x: 48, y: 35 } },
    { city: "Lagos", country: "Nigeria", riskLevel: "High" as const, alertCount: 8, coords: { x: 47, y: 56 } },
    { city: "Kyiv", country: "Ukraine", riskLevel: "Medium" as const, alertCount: 2, coords: { x: 54, y: 32 } },
    { city: "Mumbai", country: "India", riskLevel: "Low" as const, alertCount: 1, coords: { x: 67, y: 49 } },
    { city: "Singapore", country: "Singapore", riskLevel: "Low" as const, alertCount: 0, coords: { x: 74, y: 58 } }
  ];

  return {
    totalTransactions,
    totalVolume,
    averageRiskScore,
    frozenVolume: frozenPacketsValue,
    activeAlertsCount,
    packetCount,
    riskBreakdown,
    geographicThreats
  };
}

// REST API ROUTING

// 1. Get List of Users / Wallets
app.get("/api/users", (req, res) => {
  res.json(users);
});

// 2. Fetch Transactions
app.get("/api/transactions", (req, res) => {
  res.json(transactions);
});

// 3. Fetch Packets
app.get("/api/packets", (req, res) => {
  res.json(packets);
});

// 4. Fetch Blockchain Blocks
app.get("/api/blockchain", (req, res) => {
  res.json(blockchain);
});

// 5. Fetch Alerts
app.get("/api/alerts", (req, res) => {
  res.json(activeAlerts);
});

// 6. Delete Alert / Clear Alerts (Simulate Alert resolution)
app.post("/api/alerts/clear", (req, res) => {
  activeAlerts = [];
  res.json({ success: true, message: "All forensic threat alerts cleared." });
});

// 7. Fetch Dashboard Analytics
app.get("/api/stats", (req, res) => {
  res.json(getSystemStats());
});

// 8. Create / Send a Transaction (Triggers Packetization, Risk Scoring, Blockchain Ledger)
app.post("/api/transactions", (req, res) => {
  const { sender_id, receiver_id, amount } = req.body;
  
  const sender = users.find(u => u.user_id === sender_id);
  const receiver = users.find(u => u.user_id === receiver_id);
  
  if (!sender || !receiver) {
    return res.status(404).json({ error: "Sender or receiver account not found." });
  }

  const amtNum = parseFloat(amount);
  if (isNaN(amtNum) || amtNum <= 0) {
    return res.status(400).json({ error: "Invalid transaction amount." });
  }

  if (sender.balance < amtNum) {
    return res.status(400).json({ error: "Insufficient account balance." });
  }

  // Deduct/Add balances
  sender.balance -= amtNum;
  receiver.balance += amtNum;

  // 1. Determine Risk Score and Risk Factors
  let riskScore = 5 + Math.floor(Math.random() * 15); // Base random risk
  const riskFactors: string[] = [];

  if (receiver.isFlagged) {
    riskScore += 50;
    riskFactors.push("Recipient wallet matches international fraudulent blacklist signature");
  }
  if (amtNum > 15000) {
    riskScore += 15;
    riskFactors.push("Abnormally large transaction amount flagged for AML screening");
  }
  if (sender.role === "victim" && receiver.role === "scammer") {
    riskScore += 20;
    riskFactors.push("Anomalous communication and movement vector correlates with active phishing campaign");
  }

  // Enforce bounds
  riskScore = Math.min(100, Math.max(0, riskScore));

  const transaction_id = `TX_${Math.floor(100000 + Math.random() * 900000)}`;
  const timestamp = new Date().toISOString();

  // 2. Packetize Amount
  // Convert money into discrete traceable digital packets. Standard packet is ₹500 or maximum of 15 packets
  const targetPacketVal = amtNum <= 2000 ? 200 : 500;
  const packetCount = Math.min(15, Math.max(1, Math.floor(amtNum / targetPacketVal)));
  const finalPacketVal = Math.round((amtNum / packetCount) * 100) / 100;

  const currentDevice = DEVICES[Math.floor(Math.random() * DEVICES.length)];
  const senderLocation = getRandomLocation(sender.role);
  const senderIp = getRandomIP();

  const newPackets: Packet[] = [];

  for (let i = 0; i < packetCount; i++) {
    const packet_id = `PKT-${crypto.randomBytes(1).toString("hex").toUpperCase()}${Math.floor(100 + Math.random() * 900)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const security_status = riskScore >= 71 ? "suspicious" : "safe";

    const pkt: Packet = {
      packet_id,
      packet_value: finalPacketVal,
      owner_id: receiver_id,
      owner_name: receiver.name,
      location: `${senderLocation.city}, ${senderLocation.country}`,
      ip: senderIp,
      device: currentDevice,
      journey: [
        {
          timestamp,
          action: `Packet Minted & Verified (${sender.name} Wallet)`,
          from_name: sender.name,
          to_name: receiver.name,
          location: `${senderLocation.city}, ${senderLocation.country}`,
          ip: senderIp,
          device: currentDevice,
          risk_score: Math.round(riskScore * 0.3)
        },
        {
          timestamp,
          action: "Transferred",
          from_name: sender.name,
          to_name: receiver.name,
          location: `${senderLocation.city}, ${senderLocation.country}`,
          ip: senderIp,
          device: currentDevice,
          risk_score: riskScore
        }
      ],
      security_status,
      transaction_id
    };

    packets.push(pkt);
    newPackets.push(pkt);

    // Write to Blockchain Ledger
    addBlockchainBlock(packet_id, "Genesis", `Minted packet of ₹${finalPacketVal} inside ${sender.name}'s account.`);
    addBlockchainBlock(packet_id, "Transfer", `Transferred ownership of ₹${finalPacketVal} to ${receiver.name}. Risk Score: ${riskScore}%.`);
  }

  // 3. Save Transaction
  const newTx: Transaction = {
    transaction_id,
    sender_id,
    sender_name: sender.name,
    receiver_id,
    receiver_name: receiver.name,
    amount: amtNum,
    timestamp,
    risk_score: riskScore,
    status: "completed",
    risk_factors: riskFactors.length > 0 ? riskFactors : ["Verified secure routing route"],
    packet_count: packetCount
  };

  transactions.unshift(newTx);

  // 4. Generate system alerts if risk score is high
  if (riskScore >= 71) {
    const alertId = `AL_${Math.floor(100 + Math.random() * 900)}`;
    activeAlerts.unshift({
      id: alertId,
      timestamp,
      message: `Forensic Alert: Highly suspicious transaction of ₹${amtNum} from ${sender.name} to ${receiver.name} flagged with a Risk Score of ${riskScore}%.`,
      severity: "High",
      transaction_id
    });

    // Simulate cybercriminal layering activity (multi-hop forwarding) in the background after some delay!
    // To represent how the scammer moves money quickly, we will immediately simulate 
    // forwarding 60% of the generated packets to "Fake Merchant Shell" (usr_scam2) 
    // and then to "Offshore Shadow Wallet" (usr_offshore) to let the admin trace the scam journey!
    setTimeout(() => {
      const packetsToForward = newPackets.slice(0, Math.ceil(newPackets.length * 0.6));
      packetsToForward.forEach((pkt) => {
        // Hop 2: Scam Wallet -> Fake Merchant Shell
        pkt.owner_id = "usr_scam2";
        pkt.owner_name = "Fake Merchant Shell";
        const hop2Location = CITIES[3]; // Lagos, Nigeria
        const hop2Ip = getRandomIP();
        const hop2Timestamp = new Date().toISOString();

        pkt.journey.push({
          timestamp: hop2Timestamp,
          action: "Layering Forward (Hop 2)",
          from_name: "Scam Wallet v1 (Flagged)",
          to_name: "Fake Merchant Shell",
          location: `${hop2Location.city}, ${hop2Location.country}`,
          ip: hop2Ip,
          device: DEVICES[4],
          risk_score: 94
        });
        addBlockchainBlock(pkt.packet_id, "Forward", `Forwarded packet from Scam Wallet to Fake Merchant Shell in Lagos, Nigeria.`);

        // Hop 3: Fake Merchant Shell -> Offshore Shadow Wallet
        setTimeout(() => {
          pkt.owner_id = "usr_offshore";
          pkt.owner_name = "Offshore Shadow Wallet";
          const hop3Location = CITIES[4]; // Geneva, Switzerland
          const hop3Ip = getRandomIP();
          const hop3Timestamp = new Date().toISOString();

          pkt.journey.push({
            timestamp: hop3Timestamp,
            action: "Layering Offshore Escape (Hop 3)",
            from_name: "Fake Merchant Shell",
            to_name: "Offshore Shadow Wallet",
            location: `${hop3Location.city}, ${hop3Location.country}`,
            ip: hop3Ip,
            device: DEVICES[4],
            risk_score: 99
          });
          addBlockchainBlock(pkt.packet_id, "Layering", `Escaped tracing to Offshore Private Escrow Ledger in Geneva, Switzerland.`);
          
          activeAlerts.unshift({
            id: `AL_${Math.floor(200 + Math.random() * 900)}`,
            timestamp: hop3Timestamp,
            message: `Trace Escape Alert: Suspicious packet series ${pkt.packet_id} reached offshore tax haven Swiss Escrow.`,
            severity: "High",
            packet_id: pkt.packet_id
          });
        }, 3000);
      });
    }, 2000);
  }

  res.status(201).json(newTx);
});

// 9. Freeze Packets (Admin Action)
app.post("/api/packets/freeze", (req, res) => {
  const { packet_ids } = req.body;
  if (!Array.isArray(packet_ids) || packet_ids.length === 0) {
    return res.status(400).json({ error: "Invalid array of packet IDs." });
  }

  let count = 0;
  packet_ids.forEach(id => {
    const pkt = packets.find(p => p.packet_id === id);
    if (pkt && pkt.security_status !== "frozen") {
      pkt.security_status = "frozen";
      count++;
      
      // Update transaction status if all of its packets are frozen
      const associatedTx = transactions.find(t => t.transaction_id === pkt.transaction_id);
      if (associatedTx) {
        associatedTx.status = "frozen";
      }

      // Log in blockchain
      addBlockchainBlock(id, "Freeze", `Packet asset locked/frozen by Administrative Emergency Order.`);
    }
  });

  res.json({ success: true, message: `Successfully frozen ${count} suspicious packets/digital assets.`, frozenCount: count });
});

// 10. AI Fraud Assistant: "Is my transaction safe?" Chat Route
app.post("/api/assistant/chat", async (req, res) => {
  const { messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const userQuery = messages[messages.length - 1].text;

  // Provide rich context about the current system state to Gemini so it acts as an intelligent auditor
  const recentTxsSummary = transactions.slice(0, 5).map(tx => 
    `ID: ${tx.transaction_id}, From: ${tx.sender_name}, To: ${tx.receiver_name}, Amount: ₹${tx.amount}, Risk: ${tx.risk_score}%, Status: ${tx.status}`
  ).join("\n");

  const flaggedPacketsSummary = packets.filter(p => p.security_status !== "safe").slice(0, 5).map(p => 
    `Packet: ${p.packet_id}, Owner: ${p.owner_name}, Value: ₹${p.packet_value}, Status: ${p.security_status}, Current Location: ${p.location}`
  ).join("\n");

  const systemContext = `
You are the TracePay AI Cybersecurity Lead Auditor, an expert in cryptocurrency transaction forensics, digital packet routing, and anti-money laundering (AML).
The application, TracePay AI, simulates a cutting-edge fintech environment that packetizes digital currency amounts into secure, traceable packets to audit illicit money movement (multi-hop layering chains).

Current Simulated State Summary:
Total Transactions Simulated: ${transactions.length}
Total Packets Minted: ${packets.length}
Frozen Assets Value: ₹${packets.filter(p => p.security_status === "frozen").reduce((acc, p) => acc + p.packet_value, 0)}

Recent Transactions in System:
${recentTxsSummary || "No transactions recorded yet."}

Flagged/Suspicious Digital Packets currently tracked:
${flaggedPacketsSummary || "No flagged or suspicious packets at this moment."}

Your Guidelines:
1. Provide extremely professional, forensic-focused, and direct responses as a cybersecurity analyst.
2. If the user asks if their transaction is safe, look at their query or transactions. If they mention specific names (like Alice, Bob, Carol) or transaction IDs, analyze them directly using the context provided above.
3. Suggest anti-phishing tips, transaction packet analysis (e.g. explain that packetizing money allows investigators to trace split amounts and layered routing), and highlight our administrative "Freeze" protocol.
4. Keep the response clean and format with Markdown. Do not expose internal technical code files.
  `;

  if (ai) {
    try {
      // Use the gemini-3.5-flash model as required by the guidelines for basic text tasks
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userQuery,
        config: {
          systemInstruction: systemContext,
          temperature: 0.7,
        },
      });

      const responseText = response.text || "I apologize, but I could not analyze the trace stream at this moment.";
      res.json({ reply: responseText });
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      res.json({ 
        reply: `[Simulated Analyst Response - API Key issue or Rate limit]: Based on the fintech cybersecurity packetizer, we analyzed your query. If you're checking on transactions involving flagged wallets (like Scam Wallet v1), the risk index is extremely High (88%+). We recommend utilizing our **Administrative Freeze Control** to lock the suspicious packets immediately to prevent further offshore layering.` 
      });
    }
  } else {
    // Graceful fallback response when GEMINI_API_KEY is not defined
    const lowercaseQuery = userQuery.toLowerCase();
    let reply = "";

    if (lowercaseQuery.includes("safe") || lowercaseQuery.includes("risk")) {
      reply = `### TracePay AI Forensic Risk Analysis\n\nBased on current ledger parameters, transactions to **Scam Wallet v1** and **Fake Merchant Shell** are classified as **HIGH RISK** (Risk Index > 80%).\n\n**Detected Indicators:**\n* Recipient addresses belong to blacklisted laundering nodes.\n* Geographic IP mismatch (Mumbai to Geneva in 2 minutes).\n* Device signature utilizes unverified curl scripts.\n\n**Recommendation:** Trigger immediate **Emergency Asset Freeze** to stop packetized money propagation.`;
    } else if (lowercaseQuery.includes("packet") || lowercaseQuery.includes("how it works")) {
      reply = `### How Digital Packetization Works\n\nInstead of treating a transaction as a single block amount, **TracePay AI** converts the ledger value into discrete digital packets of uniform value (e.g., ₹500 or ₹3,000 each). Each packet carries a cryptographic tag, travel history, and real-time device ID.\n\nEven when scammers try to "layer" or "smurf" money across multiple proxy accounts, the packets' **cryptographic serials are tracked recursively**, showing the exact end-to-end flow from the victim to the final cash-out point.`;
    } else {
      reply = `### TracePay AI Forensic Terminal\n\nGreetings. I am the **TracePay AI Forensic Agent**. I monitor all simulated transactions, packetization protocols, and blockchain ledgers for anomaly signals.\n\nHow can I assist you with digital transaction auditing today? You can ask:\n* "Is my transaction to Scam Wallet safe?"\n* "How do we trace packetized money?"\n* "What is the risk profile of Alice's transfers?"`;
    }
    res.json({ reply });
  }
});

// START VITE OR STATIC SERVING MIDDLEWARE
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TracePay AI full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
