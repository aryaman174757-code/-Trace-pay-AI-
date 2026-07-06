import React, { useState } from "react";
import { Search, Layers, MapPin, Cpu, Clock, AlertTriangle, ShieldAlert, CheckCircle, ArrowRight, CornerDownRight, Server, Globe } from "lucide-react";
import { Packet } from "../types";

interface PacketTracerProps {
  packets: Packet[];
  selectedPacketId: string | null;
  onSelectPacket: (packet_id: string | null) => void;
  onFreezeSinglePacket: (packet_id: string) => Promise<void>;
  isActionLoading: boolean;
}

export default function PacketTracer({
  packets,
  selectedPacketId,
  onSelectPacket,
  onFreezeSinglePacket,
  isActionLoading,
}: PacketTracerProps) {
  const [searchInput, setSearchInput] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput) return;

    // Try finding exact or partial packet match
    const found = packets.find(
      (p) =>
        p.packet_id.toLowerCase() === searchInput.trim().toLowerCase() ||
        p.packet_id.toLowerCase().includes(searchInput.trim().toLowerCase())
    );

    if (found) {
      onSelectPacket(found.packet_id);
    } else {
      alert("No digital packet matches the search identifier.");
    }
  };

  const selectedPacket = packets.find((p) => p.packet_id === selectedPacketId);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm" id="packet-tracer-root">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-3 mb-4">
        <div>
          <h3 className="text-md font-bold text-[#111827] flex items-center gap-2 font-sans">
            <Layers className="w-4 h-4 text-blue-600" />
            Packet-level Digital Currency Forensic Tracker
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Trace individual digital currency packets recursively across multi-hop transactions.
          </p>
        </div>

        {/* Action: Search */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Search Packet Serial (e.g. PKT-F2)"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="bg-white border border-gray-300 text-gray-900 rounded-lg px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-blue-500 w-[220px] shadow-sm"
            id="tracer-search-box"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-mono transition-all font-semibold shadow-sm cursor-pointer"
          >
            Trace
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: LIST of Packets to Click (5 cols) */}
        <div className="lg:col-span-5 border-r border-gray-100 pr-0 lg:pr-6">
          <p className="text-xs text-gray-500 font-sans mb-3 font-semibold">
            Select a packet from the active pool to run trace diagrams:
          </p>

          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {packets.map((p) => (
              <div
                key={p.packet_id}
                onClick={() => onSelectPacket(p.packet_id)}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs font-mono ${
                  p.packet_id === selectedPacketId
                    ? "bg-blue-50/50 border-blue-500 text-[#111827] shadow-xs"
                    : "bg-white border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                <div>
                  <p className="font-bold">{p.packet_id}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Owner: {p.owner_name}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-600">₹{p.packet_value.toLocaleString()}</p>
                  <span
                    className={`inline-block text-[9px] px-1 py-0 rounded font-bold uppercase mt-1 ${
                      p.security_status === "safe"
                        ? "text-emerald-700 bg-emerald-50 border border-emerald-100"
                        : p.security_status === "frozen"
                        ? "text-blue-700 bg-blue-50 border border-blue-100"
                        : "text-red-700 bg-red-50 border border-red-100 animate-pulse"
                    }`}
                  >
                    {p.security_status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: DETAIL TIMELINE GRAPH (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          {selectedPacket ? (
            <div className="space-y-5">
              {/* Packet Details Top Card */}
              <div className="bg-gray-50 border border-gray-200 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 shadow-inner">
                <div className="space-y-1">
                  <p className="text-[10px] text-gray-400 font-mono font-semibold">TRACKED SERIAL</p>
                  <p className="text-sm font-bold text-[#111827] font-mono flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-blue-600" />
                    {selectedPacket.packet_id}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] text-gray-400 font-mono font-semibold">DENOMINATION VALUE</p>
                  <p className="text-sm font-bold text-blue-600 font-mono">
                    ₹{selectedPacket.packet_value.toLocaleString()} INR
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] text-gray-400 font-mono font-semibold">CURRENT OWNER</p>
                  <p className="text-sm font-bold text-gray-700 font-mono">{selectedPacket.owner_name}</p>
                </div>

                {/* Single Packet Freeze trigger */}
                {selectedPacket.security_status !== "frozen" && (
                  <button
                    onClick={() => onFreezeSinglePacket(selectedPacket.packet_id)}
                    disabled={isActionLoading}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all shadow-sm cursor-pointer shrink-0"
                  >
                    {isActionLoading ? "..." : "❄️ FREEZE"}
                  </button>
                )}
              </div>

              {/* Step-by-Step Hop Timeline */}
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
                {selectedPacket.journey.map((step, i) => (
                  <div key={i} className="relative text-xs font-mono">
                    {/* Ring Indicator */}
                    <span
                      className={`absolute -left-6 top-1.5 w-3 h-3 rounded-full border-2 border-white ${
                        step.risk_score <= 30
                          ? "bg-emerald-500"
                          : step.risk_score <= 70
                          ? "bg-amber-500"
                          : "bg-red-600 animate-pulse"
                      }`}
                    ></span>

                    <div className="bg-white border border-gray-200 p-3.5 rounded-xl space-y-2 shadow-xs">
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div>
                          <p className="font-bold text-[#111827] flex items-center gap-1.5">
                            <CornerDownRight className="w-3.5 h-3.5 text-gray-400" />
                            {step.action}
                          </p>
                          <p className="text-[9px] text-gray-400 flex items-center gap-1.5 mt-0.5">
                            <Clock className="w-3 h-3 text-gray-400" />
                            {new Date(step.timestamp).toLocaleTimeString()}{" "}
                            ({new Date(step.timestamp).toLocaleDateString()})
                          </p>
                        </div>

                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold ${
                            step.risk_score <= 30
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : step.risk_score <= 70
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-red-50 text-red-700 border-red-200 font-bold animate-pulse"
                          }`}
                        >
                          Risk: {step.risk_score}%
                        </span>
                      </div>

                      {/* Hop details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-gray-600 border-t border-gray-100 pt-2">
                        <p className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <span>Loc: <strong>{step.location}</strong></span>
                        </p>
                        <p className="flex items-center gap-1">
                          <Globe className="w-3 h-3 text-gray-400" />
                          <span>IP: <strong>{step.ip}</strong></span>
                        </p>
                        <p className="col-span-2 flex items-center gap-1">
                          <Cpu className="w-3 h-3 text-gray-400" />
                          <span>Device: <strong>{step.device}</strong></span>
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[300px] border border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-center p-4">
              <Layers className="w-10 h-10 text-gray-400 mb-2 animate-bounce" />
              <p className="text-gray-500 text-xs font-mono">No Packet Selected</p>
              <p className="text-gray-450 text-[10px] font-sans mt-1">
                Select a digital packet from the ledger list on the left to review its end-to-end routing journey.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
