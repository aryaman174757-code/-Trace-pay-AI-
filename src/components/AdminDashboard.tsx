import React, { useState } from "react";
import { Shield, ShieldAlert, Users, AlertTriangle, Play, Pause, Compass, Zap, HelpCircle, Flame, CheckCircle, RefreshCw, Layers } from "lucide-react";
import { User, Transaction, Packet, SystemStats } from "../types";

interface AdminDashboardProps {
  stats: SystemStats;
  alerts: { id: string; timestamp: string; message: string; severity: "Low" | "Medium" | "High"; transaction_id?: string; packet_id?: string }[];
  packets: Packet[];
  onFreezePackets: (packet_ids: string[]) => Promise<void>;
  onClearAlerts: () => Promise<void>;
  onSelectPacket: (packet_id: string) => void;
  transactions: Transaction[];
  isActionLoading: boolean;
}

export default function AdminDashboard({
  stats,
  alerts,
  packets,
  onFreezePackets,
  onClearAlerts,
  onSelectPacket,
  transactions,
  isActionLoading,
}: AdminDashboardProps) {
  const [selectedThreatRegion, setSelectedThreatRegion] = useState<string | null>(null);

  // Filter out packets associated with a particular alert to freeze
  const handleFreezeFromAlert = async (alert: any) => {
    let packetIdsToFreeze: string[] = [];
    if (alert.transaction_id) {
      // Find all packets with this transaction_id
      packetIdsToFreeze = packets
        .filter((p) => p.transaction_id === alert.transaction_id && p.security_status !== "frozen")
        .map((p) => p.packet_id);
    } else if (alert.packet_id) {
      // If specific packet id mentioned
      const singlePkt = packets.find((p) => p.packet_id === alert.packet_id || p.packet_id.startsWith(alert.packet_id));
      if (singlePkt && singlePkt.security_status !== "frozen") {
        packetIdsToFreeze = [singlePkt.packet_id];
      }
    }

    if (packetIdsToFreeze.length > 0) {
      await onFreezePackets(packetIdsToFreeze);
    } else {
      alert("No active unfrozen packets found for this threat event.");
    }
  };

  return (
    <div className="space-y-6" id="admin-dashboard-root">
      {/* SECTION 1: STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-600">
            <Zap className="w-12 h-12" />
          </div>
          <p className="text-[10px] text-gray-400 font-mono tracking-wider uppercase font-semibold">Active Transaction Channels</p>
          <p className="text-2xl font-bold font-mono text-[#111827] mt-1.5">{stats.totalTransactions} simulated</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse"></span>
            <span className="text-[11px] text-blue-600 font-mono font-bold">Vol: ₹{stats.totalVolume.toLocaleString()}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-red-600">
            <ShieldAlert className="w-12 h-12" />
          </div>
          <p className="text-[10px] text-gray-400 font-mono tracking-wider uppercase font-semibold">Avg System Risk Index</p>
          <p className="text-2xl font-bold font-mono text-red-600 mt-1.5">{stats.averageRiskScore}%</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className={`w-1.5 h-1.5 rounded-full ${stats.averageRiskScore > 50 ? "bg-red-500 animate-ping" : "bg-yellow-500"}`}></span>
            <span className="text-[11px] text-gray-500 font-sans">
              {stats.averageRiskScore > 50 ? "Elevated Threat Protocol" : "Nominal Security Grid"}
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-600">
            <Shield className="w-12 h-12" />
          </div>
          <p className="text-[10px] text-gray-400 font-mono tracking-wider uppercase font-semibold">Administrative Asset Freeze</p>
          <p className="text-2xl font-bold font-mono text-blue-600 mt-1.5">₹{stats.frozenVolume.toLocaleString()}</p>
          <div className="flex items-center gap-1 mt-2 text-[11px] text-blue-600 font-mono font-bold">
            <CheckCircle className="w-3.5 h-3.5 text-blue-600 inline" />
            <span>Laundered packets frozen</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-emerald-600">
            <Layers className="w-12 h-12" />
          </div>
          <p className="text-[10px] text-gray-400 font-mono tracking-wider uppercase font-semibold">Traceable Minted Packets</p>
          <p className="text-2xl font-bold font-mono text-emerald-600 mt-1.5">{stats.packetCount} packets</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span className="text-[11px] text-gray-500 font-sans">Full path history preserved</span>
          </div>
        </div>
      </div>

      {/* SECTION 2: MAP & NETWORK FLOW DUAL DISPLAY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Network Transaction Mapping Node Graph (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <h3 className="text-md font-bold text-[#111827] flex items-center gap-2 font-sans">
              <Compass className="w-4 h-4 text-blue-600" />
              Live Network Transaction Mapping & Packet Propagation
            </h3>
            <span className="bg-blue-50 text-[10px] font-mono text-blue-700 px-2 py-0.5 rounded border border-blue-100 font-semibold">
              Auto-Audit Flow
            </span>
          </div>

          <p className="text-xs text-gray-500 mb-4 font-sans leading-relaxed">
            Forensic graph illustrating money splitting and rapid multi-hop layering. Select a packet or trigger a suspicious transfer to watch asset streams flow to Swiss accounts.
          </p>

          {/* SVG-Based Forensic Visual Node Graph */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl h-[320px] relative overflow-hidden flex items-center justify-center">
            {/* Radar Circular Sweep Indicator Behind Graph */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05]">
              <div className="w-80 h-80 rounded-full border border-blue-500 flex items-center justify-center relative">
                <div className="absolute w-[100%] h-[1px] bg-blue-500 radar-line origin-center"></div>
                <div className="w-48 h-48 rounded-full border border-blue-500"></div>
                <div className="w-24 h-24 rounded-full border border-blue-500"></div>
              </div>
            </div>

            <svg className="w-full h-full" viewBox="0 0 700 320" xmlns="http://www.w3.org/2000/svg">
              {/* Core Nodes Position Specifications:
                  Victim (Alice): (100, 160)
                  Scam Wallet v1 (Hacker Hub): (280, 80)
                  Fake Merchant (Middle Hop): (440, 160)
                  Bob (Legit Node): (280, 240)
                  Offshore Swiss Account (Final Escape): (580, 80)
              */}

              {/* Edge Connections with flow styles */}
              <defs>
                <linearGradient id="grad-scam" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#dc2626" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ea580c" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="grad-legit" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#16a34a" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#0891b2" stopOpacity="0.8" />
                </linearGradient>
              </defs>

              {/* Paths Connecting Nodes */}
              {/* Alice -> Scam Wallet v1 */}
              <path
                d="M 120 150 Q 190 100 260 90"
                stroke="url(#grad-scam)"
                strokeWidth="2"
                fill="none"
                strokeDasharray="6,4"
              />
              {/* Alice -> Bob Trader */}
              <path
                d="M 120 170 Q 190 220 260 230"
                stroke="url(#grad-legit)"
                strokeWidth="1.5"
                fill="none"
              />
              {/* Scam Wallet v1 -> Fake Merchant */}
              <path
                d="M 300 90 Q 370 120 420 150"
                stroke="url(#grad-scam)"
                strokeWidth="2"
                fill="none"
                strokeDasharray="6,4"
              />
              {/* Fake Merchant -> Offshore Shadow Wallet */}
              <path
                d="M 460 150 Q 520 110 560 95"
                stroke="#dc2626"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray="8,5"
              />

              {/* Glowing animated transfer packets */}
              {/* Packet moving Alice -> Scam Wallet */}
              <circle cx="0" cy="0" r="4.5" fill="#dc2626">
                <animateMotion
                  path="M 120 150 Q 190 100 260 90"
                  begin="0s"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </circle>
              {/* Packet moving Alice -> Bob */}
              <circle cx="0" cy="0" r="3.5" fill="#16a34a">
                <animateMotion
                  path="M 120 170 Q 190 220 260 230"
                  begin="1s"
                  dur="6s"
                  repeatCount="indefinite"
                />
              </circle>
              {/* Packet moving Scam -> Merchant */}
              <circle cx="0" cy="0" r="4" fill="#ea580c">
                <animateMotion
                  path="M 300 90 Q 370 120 420 150"
                  begin="2s"
                  dur="3s"
                  repeatCount="indefinite"
                />
              </circle>
              {/* Packet moving Merchant -> Offshore Shadow */}
              <circle cx="0" cy="0" r="4.5" fill="#dc2626">
                <animateMotion
                  path="M 460 150 Q 520 110 560 95"
                  begin="1.5s"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* Graph Interactive Nodes */}
              {/* 1. Alice Vance (Victim) */}
              <g transform="translate(100, 160)" className="cursor-pointer select-none">
                <circle r="22" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                <text y="5" textAnchor="middle" fill="#111827" fontSize="10" fontWeight="bold" fontFamily="monospace">ALICE</text>
                <text y="32" textAnchor="middle" fill="#6b7280" fontSize="9" fontFamily="sans-serif">Victim Ledger</text>
              </g>

              {/* 2. Scam Wallet v1 */}
              <g transform="translate(280, 80)" className="cursor-pointer select-none">
                <circle r="24" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" />
                <text y="4" textAnchor="middle" fill="#991b1b" fontSize="8" fontWeight="bold" fontFamily="monospace">SCAM_W1</text>
                <text y="34" textAnchor="middle" fill="#dc2626" fontSize="9" fontWeight="bold" fontFamily="sans-serif">HACKER HUB</text>
              </g>

              {/* 3. Bob Trader */}
              <g transform="translate(280, 240)" className="cursor-pointer select-none">
                <circle r="20" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
                <text y="5" textAnchor="middle" fill="#15803d" fontSize="9" fontWeight="bold" fontFamily="monospace">BOB_T</text>
                <text y="30" textAnchor="middle" fill="#6b7280" fontSize="8" fontFamily="sans-serif">Legit Trader</text>
              </g>

              {/* 4. Fake Merchant Shell */}
              <g transform="translate(440, 160)" className="cursor-pointer select-none">
                <circle r="22" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
                <text y="4" textAnchor="middle" fill="#92400e" fontSize="8" fontWeight="bold" fontFamily="monospace">MERCH_SHELL</text>
                <text y="32" textAnchor="middle" fill="#d97706" fontSize="9" fontFamily="sans-serif">Lagos Hop</text>
              </g>

              {/* 5. Offshore Shadow Wallet */}
              <g transform="translate(580, 80)" className="cursor-pointer select-none">
                <circle r="24" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" className="animate-pulse" />
                <text y="4" textAnchor="middle" fill="#dc2626" fontSize="8" fontWeight="bold" fontFamily="monospace">OFFSHORE</text>
                <text y="34" textAnchor="middle" fill="#991b1b" fontSize="9" fontWeight="bold" fontFamily="sans-serif">SWISS ESCROW</text>
              </g>
            </svg>

            {/* Float HUD Indicator */}
            <div className="absolute bottom-3 left-3 bg-white/95 border border-gray-200 p-2.5 rounded text-[10px] font-mono text-gray-600 space-y-0.5 shadow-sm">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block"></span>
                <span>Green Packets: Safe Transfers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-red-500 rounded-full inline-block"></span>
                <span>Red Packets: Laundering Chain</span>
              </div>
            </div>
          </div>
        </div>

        {/* Geographic Threat Map (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm relative">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <h3 className="text-md font-bold text-[#111827] flex items-center gap-2 font-sans">
              <Compass className="w-4 h-4 text-blue-600" />
              Interactive Geographic Threat Heatmap
            </h3>
          </div>

          <p className="text-xs text-gray-500 mb-4 font-sans leading-relaxed">
            Forensic analysis of cybercrime transfer nodes instead of exact GPS coordinates. Swiss and Nigerian regions register critical risk volumes.
          </p>

          {/* Radar Screen Styled Grid Map */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl h-[240px] relative overflow-hidden">
            {/* Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.4] bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:16px_16px]"></div>

            {/* Threat Nodes placement */}
            {stats.geographicThreats.map((threat) => (
              <div
                key={threat.city}
                onClick={() => setSelectedThreatRegion(threat.city === selectedThreatRegion ? null : threat.city)}
                style={{ left: `${threat.coords.x}%`, top: `${threat.coords.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-10"
              >
                {/* Concentric Pulses */}
                <span
                  className={`absolute -inset-2.5 rounded-full opacity-40 animate-ping ${
                    threat.riskLevel === "High"
                      ? "bg-red-500"
                      : threat.riskLevel === "Medium"
                      ? "bg-yellow-500"
                      : "bg-emerald-500"
                  }`}
                ></span>
                <span
                  className={`block w-3.5 h-3.5 rounded-full border-2 border-white ${
                    threat.riskLevel === "High"
                      ? "bg-red-500 hover:bg-red-400"
                      : threat.riskLevel === "Medium"
                      ? "bg-yellow-500 hover:bg-yellow-400"
                      : "bg-emerald-500 hover:bg-emerald-400"
                  } transition-all`}
                ></span>

                {/* City name text tip */}
                <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-white border border-gray-200 px-2 py-1 rounded text-[9px] font-mono text-gray-800 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
                  {threat.city} ({threat.riskLevel})
                </div>
              </div>
            ))}

            {/* HUD details display */}
            {selectedThreatRegion ? (
              <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 border border-gray-200 p-2.5 rounded-lg text-[10px] font-mono text-gray-700 shadow-md">
                {(() => {
                  const region = stats.geographicThreats.find((r) => r.city === selectedThreatRegion);
                  if (!region) return null;
                  return (
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-[#111827]">
                          NODE: {region.city.toUpperCase()}, {region.country.toUpperCase()}
                        </p>
                        <p className="text-[9px] text-gray-500 font-sans mt-0.5">Risk Class: {region.riskLevel} Threats</p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`px-1.5 py-0.5 rounded uppercase font-bold text-[8px] ${
                            region.riskLevel === "High"
                              ? "bg-red-50 text-red-700 border border-red-100"
                              : "bg-yellow-50 text-yellow-700 border border-yellow-100"
                          }`}
                        >
                          {region.alertCount} Alerts Traced
                        </span>
                        <p className="text-[8px] text-gray-400 mt-0.5">IP routing node</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-[10px] font-mono text-gray-400">Click concentric radar threats for regional telemetry</span>
              </div>
            )}
          </div>

          {/* Regional Risk List */}
          <div className="mt-4 space-y-2 max-h-[100px] overflow-y-auto pr-1">
            {stats.geographicThreats.map((t) => (
              <div key={t.city} className="flex justify-between items-center text-[10px] font-mono border-b border-gray-100 pb-1.5">
                <span className="text-gray-600 flex items-center gap-1">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      t.riskLevel === "High" ? "bg-red-500" : t.riskLevel === "Medium" ? "bg-yellow-500" : "bg-emerald-500"
                    }`}
                  ></span>
                  {t.city}, {t.country}
                </span>
                <span className={t.riskLevel === "High" ? "text-red-600 font-bold" : "text-gray-400"}>
                  {t.riskLevel === "High" ? "🚨 HIGH-THREAT INDEX" : "NOMINAL"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 3: FORENSIC ALERTS LOG (FULL WIDTH) */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-3 mb-4">
          <div>
            <h3 className="text-md font-bold text-[#111827] flex items-center gap-2 font-sans">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              Active System Threats & Forensic Alerts Feed
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Live anomaly alerts. Click "Freeze Assets" to lock suspicious packets across the banking system.
            </p>
          </div>

          <button
            onClick={onClearAlerts}
            className="text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-mono transition-all self-start shadow-sm cursor-pointer"
            id="clear-alerts-btn"
          >
            Clear Alert Records
          </button>
        </div>

        {/* Alerts Stack */}
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {alerts.length === 0 ? (
            <div className="py-12 border border-dashed border-gray-200 rounded-lg text-center flex flex-col items-center justify-center">
              <CheckCircle className="w-8 h-8 text-emerald-500/50 mb-2" />
              <p className="text-gray-400 text-xs font-mono">No threat warnings. Cryptographic networks are stable.</p>
            </div>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-red-50/50 border border-red-100 border-l-4 border-l-red-600 p-4 rounded-r-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono bg-red-100 text-red-800 px-1.5 py-0.5 rounded border border-red-200 font-bold">
                      {alert.id}
                    </span>
                    <span className="text-[9px] font-mono text-gray-400">
                      {new Date(alert.timestamp).toLocaleTimeString()}{" "}
                      ({new Date(alert.timestamp).toLocaleDateString()})
                    </span>
                  </div>
                  <p className="text-xs text-gray-800 font-mono leading-relaxed">{alert.message}</p>
                </div>

                {/* Freeze Button Action */}
                <button
                  onClick={() => handleFreezeFromAlert(alert)}
                  disabled={isActionLoading}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition-all shadow-sm cursor-pointer shrink-0"
                >
                  {isActionLoading ? "LOCKING..." : "❄️ FREEZE ASSETS"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
