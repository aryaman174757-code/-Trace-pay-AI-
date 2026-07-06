import React, { useState } from "react";
import { Send, DollarSign, Layers, Clock, AlertTriangle, CheckCircle, ShieldAlert, Cpu, Search, MapPin, Eye, ArrowRight, CornerDownRight } from "lucide-react";
import { User, Transaction, Packet } from "../types";

interface UserDashboardProps {
  currentUser: User;
  users: User[];
  transactions: Transaction[];
  packets: Packet[];
  onSendTransaction: (sender_id: string, receiver_id: string, amount: number) => Promise<void>;
  onSelectPacket: (packet_id: string) => void;
  isSending: boolean;
}

export default function UserDashboard({
  currentUser,
  users,
  transactions,
  packets,
  onSendTransaction,
  onSelectPacket,
  isSending,
}: UserDashboardProps) {
  const [recipientId, setRecipientId] = useState("");
  const [amount, setAmount] = useState("");
  const [formError, setFormError] = useState("");
  const [txSuccessMessage, setTxSuccessMessage] = useState("");
  const [packetSearchTerm, setPacketSearchTerm] = useState("");

  const userTransactions = transactions.filter(
    (t) => t.sender_id === currentUser.user_id || t.receiver_id === currentUser.user_id
  );

  const userPackets = packets.filter((p) => p.owner_id === currentUser.user_id);

  // Dynamic calculation for the packet split preview
  const amtNum = parseFloat(amount) || 0;
  const previewTargetVal = amtNum <= 2000 ? 200 : 500;
  const previewCount = Math.min(15, Math.max(1, Math.floor(amtNum / previewTargetVal)));
  const previewPacketVal = amtNum > 0 ? Math.round((amtNum / previewCount) * 100) / 100 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setTxSuccessMessage("");

    if (!recipientId) {
      setFormError("Please select a recipient account.");
      return;
    }

    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      setFormError("Please enter a valid amount greater than zero.");
      return;
    }

    if (val > currentUser.balance) {
      setFormError(`Insufficient funds. Your balance is ₹${currentUser.balance.toLocaleString()}.`);
      return;
    }

    try {
      await onSendTransaction(currentUser.user_id, recipientId, val);
      const recipientName = users.find((u) => u.user_id === recipientId)?.name || "Recipient";
      setTxSuccessMessage(`Successfully routed ₹${val.toLocaleString()} to ${recipientName}.`);
      setAmount("");
      setRecipientId("");
    } catch (err: any) {
      setFormError(err.message || "An error occurred during routing.");
    }
  };

  // Filter user packets based on search
  const filteredPackets = userPackets.filter(
    (p) =>
      p.packet_id.toLowerCase().includes(packetSearchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(packetSearchTerm.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="user-dashboard-root">
      {/* LEFT COLUMN: Controls & Packetizer Simulation (7 cols) */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        {/* Balance Card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 relative overflow-hidden flex items-center justify-between shadow-sm">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
          <div>
            <p className="text-xs text-gray-400 font-mono tracking-wider flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-blue-600" />
              CURRENT SECURE LEDGER BALANCE
            </p>
            <h2 className="text-3xl md:text-4xl font-bold font-mono text-[#111827] mt-2 flex items-baseline">
              <span className="text-blue-600 text-2xl mr-1">₹</span>
              {currentUser.balance.toLocaleString()}
              <span className="text-xs text-gray-400 ml-2 font-normal">INR</span>
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded border border-blue-100 font-mono font-semibold">
                Verified Cryptographic State
              </span>
              <span className="text-xs text-gray-400 font-mono">ID: {currentUser.user_id}</span>
            </div>
          </div>
          <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl shadow-inner">
            <DollarSign className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        {/* Send Money - Packetizer Engine Simulator */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm relative">
          <h3 className="text-md font-bold text-[#111827] mb-4 flex items-center gap-2 border-b border-gray-100 pb-3 font-sans">
            <Layers className="w-4 h-4 text-blue-600" />
            Packetized Currency Transaction Engine
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4" id="packetizer-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Recipient SELECT */}
              <div>
                <label className="block text-xs font-mono text-gray-500 mb-1.5 font-semibold">RECIPIENT GATEWAY</label>
                <select
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value)}
                  className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono shadow-sm"
                  id="recipient-select"
                >
                  <option value="">-- Choose Target --</option>
                  {/* Normal users */}
                  <optgroup label="Standard Safe Accounts">
                    {users
                      .filter((u) => u.user_id !== currentUser.user_id && !u.isFlagged)
                      .map((u) => (
                        <option key={u.user_id} value={u.user_id}>
                          {u.name} (Legitimate User)
                        </option>
                      ))}
                  </optgroup>
                  {/* Scammer Accounts for simulation */}
                  <optgroup label="🚨 Flagged Laundering Accounts (Simulation)">
                    {users
                      .filter((u) => u.isFlagged)
                      .map((u) => (
                        <option key={u.user_id} value={u.user_id} className="text-red-600 font-semibold">
                          {u.name} - RISK: CRITICAL
                        </option>
                      ))}
                  </optgroup>
                </select>
              </div>

              {/* Amount INPUT */}
              <div>
                <label className="block text-xs font-mono text-gray-500 mb-1.5 font-semibold">TRANSACTION AMOUNT (INR)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2 text-gray-400 font-mono text-sm">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 10000"
                    className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg pl-8 pr-3.5 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono shadow-sm"
                    id="transaction-amount-input"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Packetization Visualizer */}
            {amtNum > 0 && (
              <div className="bg-gray-50 border border-gray-150 p-4 rounded-xl mt-2">
                <p className="text-[11px] text-gray-500 font-mono uppercase tracking-wider mb-2 flex items-center justify-between font-semibold">
                  <span>Packetizer Pre-computation</span>
                  <span className="text-blue-600 font-bold">{previewCount} packets calculated</span>
                </p>

                <div className="flex flex-wrap gap-2 max-h-[120px] overflow-y-auto p-2.5 border border-gray-250 bg-white rounded-lg shadow-inner">
                  {Array.from({ length: previewCount }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white border border-blue-100 px-2.5 py-1.5 rounded-lg flex flex-col gap-0.5 justify-center text-center select-none shadow-xs"
                    >
                      <span className="text-[9px] text-gray-400 font-mono">PKT-{i + 1}</span>
                      <span className="text-xs font-mono font-bold text-blue-600">
                        ₹{previewPacketVal.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 text-xs text-gray-600 space-y-1 font-sans">
                  <p className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 inline" />
                    Ledger will fragment <strong>₹{amtNum.toLocaleString()}</strong> into{" "}
                    <strong>{previewCount} packets</strong> of <strong>₹{previewPacketVal.toLocaleString()}</strong> each.
                  </p>
                  <p className="flex items-center gap-1.5 text-gray-500">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 inline" />
                    Each packet receives a unique secure hash, city metadata tag, and device signature.
                  </p>
                </div>
              </div>
            )}

            {/* Error / Success logs */}
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-lg text-xs flex items-start gap-2 animate-pulse font-mono">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <p>{formError}</p>
              </div>
            )}

            {txSuccessMessage && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3.5 rounded-lg text-xs flex items-start gap-2 font-mono">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                <p>{txSuccessMessage}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSending}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold py-2.5 rounded-lg text-xs tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer ${
                isSending ? "opacity-50 cursor-not-allowed" : "hover:-translate-y-0.5"
              }`}
              id="send-transaction-submit"
            >
              <Send className="w-3.5 h-3.5" />
              {isSending ? "INITIALIZING SECURE PACKETIZER FLOW..." : "EXECUTE PACKETIZED TRANSACTION"}
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT COLUMN: User Packets Grid (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        {/* Packets List */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col h-[460px]">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <h3 className="text-md font-bold text-[#111827] flex items-center gap-2 font-sans">
              <Layers className="w-4 h-4 text-blue-600" />
              My Stored Assets ({userPackets.length} Packets)
            </h3>
          </div>

          {/* Search Box */}
          <div className="relative mb-4">
            <span className="absolute left-3 top-2.5 text-gray-400">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              placeholder="Search packet serials or cities..."
              value={packetSearchTerm}
              onChange={(e) => setPacketSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-blue-500 font-mono shadow-sm"
              id="packet-search-input"
            />
          </div>

          {/* Packets Grid */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-2">
            {filteredPackets.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 border border-dashed border-gray-200 rounded-lg">
                <Layers className="w-8 h-8 text-gray-400 mb-2 animate-pulse" />
                <p className="text-gray-500 text-xs font-mono">No digital packets match query</p>
              </div>
            ) : (
              filteredPackets.map((pkt) => (
                <div
                  key={pkt.packet_id}
                  onClick={() => onSelectPacket(pkt.packet_id)}
                  className="bg-white border border-gray-200 hover:border-blue-300 hover:bg-gray-50/50 p-3 rounded-lg flex items-center justify-between cursor-pointer transition-all select-none group"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-[#111827] group-hover:text-blue-600 transition-colors">
                      {pkt.packet_id}
                    </p>
                    <p className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-gray-400" />
                      {pkt.location}
                    </p>
                  </div>

                  <div className="text-right space-y-1">
                    <p className="text-xs font-mono font-bold text-[#111827]">
                      ₹{pkt.packet_value.toLocaleString()}
                    </p>
                    <span
                      className={`inline-block text-[9px] font-mono px-1.5 py-0.5 rounded uppercase border font-semibold ${
                        pkt.security_status === "safe"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : pkt.security_status === "frozen"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "bg-red-50 text-red-700 border-red-200 animate-pulse"
                      }`}
                    >
                      {pkt.security_status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* FULL WIDTH SECTION: User's Transaction Ledger (12 cols) */}
      <div className="col-span-12">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-md font-bold text-[#111827] mb-4 flex items-center gap-2 border-b border-gray-100 pb-3 font-sans">
            <Clock className="w-4 h-4 text-blue-600" />
            Personal Cryptographic Ledger Records
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="user-ledger-table">
              <thead>
                <tr className="border-b border-gray-200 text-[10px] text-gray-400 font-mono tracking-wider uppercase">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Endpoint Sender / Receiver</th>
                  <th className="py-3 px-4">Simulated Flow Direction</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">AI Risk Score</th>
                  <th className="py-3 px-4">Processing Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-mono text-gray-700">
                {userTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500 font-mono">
                      No transaction records detected for this identity on the active network.
                    </td>
                  </tr>
                ) : (
                  userTransactions.map((tx) => {
                    const isOutgoing = tx.sender_id === currentUser.user_id;
                    const counterpart = isOutgoing ? tx.receiver_name : tx.sender_name;

                    return (
                      <tr key={tx.transaction_id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#111827]">{tx.transaction_id}</td>
                        <td className="py-3.5 px-4 text-gray-500">
                          {new Date(tx.timestamp).toLocaleTimeString()}{" "}
                          <span className="text-[10px] text-gray-400">
                            ({new Date(tx.timestamp).toLocaleDateString()})
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-gray-800">{counterpart}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                              isOutgoing
                                ? "bg-red-50 border-red-100 text-red-700"
                                : "bg-emerald-50 border-emerald-100 text-emerald-700"
                            }`}
                          >
                            {isOutgoing ? "OUTGOING WIRE" : "INCOMING PAY"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#111827]">₹{tx.amount.toLocaleString()}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                tx.risk_score <= 30
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : tx.risk_score <= 70
                                  ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                  : "bg-red-50 text-red-700 border-red-200 animate-pulse"
                              }`}
                            >
                              {tx.risk_score}%
                            </span>
                            <span className="text-[10px] text-gray-500">
                              {tx.risk_score <= 30 ? "Safe" : tx.risk_score <= 70 ? "Medium" : "HIGH ALERT"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase border ${
                              tx.status === "completed"
                                ? "bg-gray-100 text-gray-600 border-gray-200"
                                : tx.status === "frozen"
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : "bg-yellow-50 text-yellow-700 border-yellow-200"
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
