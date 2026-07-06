import React, { useState, useEffect } from "react";
import Header from "./components/Header.js";
import UserDashboard from "./components/UserDashboard.js";
import AdminDashboard from "./components/AdminDashboard.js";
import PacketTracer from "./components/PacketTracer.js";
import BlockchainLedger from "./components/BlockchainLedger.js";
import AIAssistant from "./components/AIAssistant.js";
import { User, Transaction, Packet, Block, SystemStats, ChatMessage } from "./types.js";
import { Shield, Database, Sparkles, Compass, User as UserIcon, Settings, Terminal, ShieldAlert } from "lucide-react";

export default function App() {
  // Application state
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [packets, setPackets] = useState<Packet[]>([]);
  const [blockchain, setBlockchain] = useState<Block[]>([]);
  const [alerts, setAlerts] = useState<{ id: string; timestamp: string; message: string; severity: "Low" | "Medium" | "High"; transaction_id?: string; packet_id?: string }[]>([]);
  const [stats, setStats] = useState<SystemStats>({
    totalTransactions: 0,
    totalVolume: 0,
    averageRiskScore: 0,
    frozenVolume: 0,
    activeAlertsCount: 0,
    packetCount: 0,
    riskBreakdown: { safe: 0, medium: 0, high: 0 },
    geographicThreats: []
  });

  // UI States
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<"dashboard" | "trace" | "copilot" | "blockchain">("dashboard");
  const [selectedPacketId, setSelectedPacketId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSendingTx, setIsSendingTx] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Chatbot State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Greetings. I am the TracePay AI Forensic Analyst. I monitor all packetized digital transactions on our secure network.\n\nYou can ask me to analyze potential payment risks or explain how our cryptographic transaction split protocols safeguard funds. Try sending a transaction to a flagged account to analyze the threat signals!",
      timestamp: new Date().toISOString()
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Fetch full ledger data from back-end
  const fetchData = async () => {
    setIsSyncing(true);
    try {
      const [usersRes, txsRes, packetsRes, blocksRes, alertsRes, statsRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/transactions"),
        fetch("/api/packets"),
        fetch("/api/blockchain"),
        fetch("/api/alerts"),
        fetch("/api/stats")
      ]);

      const [usersData, txsData, packetsData, blocksData, alertsData, statsData] = await Promise.all([
        usersRes.json(),
        txsRes.json(),
        packetsRes.json(),
        blocksRes.json(),
        alertsRes.json(),
        statsRes.json()
      ]);

      setUsers(usersData);
      setTransactions(txsData);
      setPackets(packetsData);
      setBlockchain(blocksData);
      setAlerts(alertsData);
      setStats(statsData);

      // Auto-initialize currentUser if not set
      if (!currentUser && usersData.length > 0) {
        // Set to Alice (the main victim user role) by default
        const alice = usersData.find((u: any) => u.user_id === "usr_alice") || usersData[0];
        setCurrentUser(alice);
      } else if (currentUser) {
        // Update currentUser balance
        const updatedSelf = usersData.find((u: any) => u.user_id === currentUser.user_id);
        if (updatedSelf) setCurrentUser(updatedSelf);
      }
    } catch (err) {
      console.error("Forensic database sync failed:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Execute Transaction
  const handleSendTransaction = async (sender_id: string, receiver_id: string, amount: number) => {
    setIsSendingTx(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender_id, receiver_id, amount })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Transaction routing failed");
      }

      // Refresh DB state
      await fetchData();
    } finally {
      setIsSendingTx(false);
    }
  };

  // Administrative Freeze Packets
  const handleFreezePackets = async (packet_ids: string[]) => {
    setIsActionLoading(true);
    try {
      const res = await fetch("/api/packets/freeze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packet_ids })
      });

      if (!res.ok) {
        throw new Error("Emergency Freeze request failed");
      }

      await fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsActionLoading(false);
    }
  };

  // Clear Alerts
  const handleClearAlerts = async () => {
    try {
      await fetch("/api/alerts/clear", { method: "POST" });
      await fetchData();
    } catch (err) {
      console.error("Failed to clear forensic threat log:", err);
    }
  };

  // Assistant Query handler
  const handleSendChatMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toISOString()
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...chatMessages, userMsg] })
      });

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: "ai",
        text: data.reply,
        timestamp: new Date().toISOString()
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Shortcut to switch views when clicking a packet in user/admin dashboard
  const handleSelectPacket = (packet_id: string | null) => {
    setSelectedPacketId(packet_id);
    setActiveTab("trace");
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col font-sans selection:bg-blue-600 selection:text-white" id="tracepay-app-root">
      {/* HEADER switcher controls */}
      <Header
        currentUser={currentUser}
        users={users}
        isAdmin={isAdmin}
        onUserChange={setCurrentUser}
        onToggleAdmin={setIsAdmin}
        onClearAlerts={handleClearAlerts}
        isSyncing={isSyncing}
        onSync={fetchData}
      />

      {/* SUB-HEADER APP PERSPECTIVE BANNER */}
      <div className="bg-gray-100 border-b border-gray-200 py-2.5 px-4 font-mono text-xs text-gray-600">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-gray-500" />
            <span>TERMINAL ACCESS PORT:</span>
            <span className="text-blue-600 font-bold tracking-wider">
              {isAdmin ? "🔒 SECURE_ADMIN_CONSOLE_v1.0" : `👥 USER_PORTAL_SESSION_ACTIVE`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span>ACTIVE ALERTS:</span>
            <span className={`font-bold px-1.5 py-0.2 rounded text-[10px] ${alerts.length > 0 ? "bg-red-50 text-red-700 border border-red-200 animate-pulse" : "bg-white text-gray-400 border border-gray-200"}`}>
              {alerts.length} DETECTED
            </span>
          </div>
        </div>
      </div>

      {/* CORE WORKSPACE */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-6" id="tracepay-workspace">
        
        {/* TAB NAVIGATION SYSTEM */}
        <div className="flex border-b border-gray-200 overflow-x-auto gap-2">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`pb-3 px-4 text-xs font-mono tracking-wider uppercase transition-all border-b-2 font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "dashboard"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            {isAdmin ? <Shield className="w-3.5 h-3.5" /> : <UserIcon className="w-3.5 h-3.5" />}
            {isAdmin ? "Admin Cockpit" : "User Wallet"}
          </button>

          <button
            onClick={() => setActiveTab("trace")}
            className={`pb-3 px-4 text-xs font-mono tracking-wider uppercase transition-all border-b-2 font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "trace"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Forensic Tracer
          </button>

          <button
            onClick={() => setActiveTab("copilot")}
            className={`pb-3 px-4 text-xs font-mono tracking-wider uppercase transition-all border-b-2 font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "copilot"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI assistant
          </button>

          <button
            onClick={() => setActiveTab("blockchain")}
            className={`pb-3 px-4 text-xs font-mono tracking-wider uppercase transition-all border-b-2 font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "blockchain"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Blockchain blocks
          </button>
        </div>

        {/* TAB WORKSPACE CONTENT PANELS */}
        <div className="flex-1 min-h-[400px]" id="tab-panels-workspace">
          {activeTab === "dashboard" && (
            isAdmin ? (
              <AdminDashboard
                stats={stats}
                alerts={alerts}
                packets={packets}
                onFreezePackets={handleFreezePackets}
                onClearAlerts={handleClearAlerts}
                onSelectPacket={handleSelectPacket}
                transactions={transactions}
                isActionLoading={isActionLoading}
              />
            ) : currentUser ? (
              <UserDashboard
                currentUser={currentUser}
                users={users}
                transactions={transactions}
                packets={packets}
                onSendTransaction={handleSendTransaction}
                onSelectPacket={handleSelectPacket}
                isSending={isSendingTx}
              />
            ) : (
              <div className="py-16 text-center text-gray-500 font-mono">
                Initiating connection port. Please wait...
              </div>
            )
          )}

          {activeTab === "trace" && (
            <PacketTracer
              packets={packets}
              selectedPacketId={selectedPacketId}
              onSelectPacket={setSelectedPacketId}
              onFreezeSinglePacket={(id) => handleFreezePackets([id])}
              isActionLoading={isActionLoading}
            />
          )}

          {activeTab === "copilot" && (
            <AIAssistant
              messages={chatMessages}
              onSendMessage={handleSendChatMessage}
              isLoading={isChatLoading}
            />
          )}

          {activeTab === "blockchain" && (
            <BlockchainLedger blocks={blockchain} />
          )}
        </div>
      </main>

      {/* FOOTER COCKPIT */}
      <footer className="bg-white border-t border-gray-200 py-4 px-6 text-center text-[10px] font-mono text-gray-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <p>© 2026 TracePay AI Secure Systems Group. All rights reserved.</p>
          <div className="flex justify-center gap-4">
            <span className="flex items-center gap-1.5 text-blue-600 font-semibold">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
              SECURE TLS-V1.3
            </span>
            <span>SHIELD_ENGINE_ACTIVE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
