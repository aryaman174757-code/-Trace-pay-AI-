import React from "react";
import { Shield, Users, Activity, ToggleLeft, RefreshCw, Terminal } from "lucide-react";
import { User } from "../types";

interface HeaderProps {
  currentUser: User | null;
  users: User[];
  isAdmin: boolean;
  onUserChange: (user: User) => void;
  onToggleAdmin: (isAdmin: boolean) => void;
  onClearAlerts: () => void;
  isSyncing: boolean;
  onSync: () => void;
}

export default function Header({
  currentUser,
  users,
  isAdmin,
  onUserChange,
  onToggleAdmin,
  onClearAlerts,
  isSyncing,
  onSync,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 p-4 sticky top-0 z-50 shadow-sm" id="tracepay-header">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Left Side: Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2.5 rounded-lg flex items-center justify-center shadow-sm">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-[#111827] font-sans">TracePay AI</h1>
              <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded border border-blue-100 font-mono tracking-wider flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-ping"></span>
                ACTIVE MONITORING
              </span>
            </div>
            <p className="text-xs text-gray-500 font-sans mt-0.5">
              AI Powered Digital Transaction Tracking & Fraud Prevention System
            </p>
          </div>
        </div>

        {/* Right Side: Role & Identity Swapping Console */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Synchronize Button */}
          <button
            onClick={onSync}
            disabled={isSyncing}
            className={`bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm ${
              isSyncing ? "opacity-50 cursor-not-allowed" : ""
            }`}
            title="Refresh Forensic Database Ledger"
            id="sync-ledger-btn"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            {isSyncing ? "Syncing..." : "Sync Ledger"}
          </button>

          {/* Identity Switcher */}
          <div className="bg-gray-50 border border-gray-200 p-1 rounded-lg flex items-center gap-2">
            <div className="text-gray-500 text-xs px-2 flex items-center gap-1 font-mono">
              <Users className="w-3.5 h-3.5 text-gray-400" />
              IDENTITY:
            </div>
            <select
              value={isAdmin ? "admin" : currentUser?.user_id || ""}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "admin") {
                  onToggleAdmin(true);
                } else {
                  onToggleAdmin(false);
                  const selectedUser = users.find((u) => u.user_id === val);
                  if (selectedUser) onUserChange(selectedUser);
                }
              }}
              className="bg-white border border-gray-300 text-gray-900 text-xs px-3 py-1.5 rounded-md focus:outline-none focus:border-blue-500 font-mono min-w-[170px] shadow-sm"
              id="identity-select"
            >
              <optgroup label="User Simulation Perspective">
                {users
                  .filter((u) => !u.isFlagged)
                  .map((u) => (
                    <option key={u.user_id} value={u.user_id}>
                      {u.name} (₹{u.balance.toLocaleString()})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Security & Threat Auditing">
                <option value="admin">🔒 TracePay Admin Panel</option>
              </optgroup>
            </select>
          </div>

          {/* Admin Toggle Shortcut */}
          <button
            onClick={() => {
              if (isAdmin) {
                // Switch back to Alice
                const alice = users.find((u) => u.user_id === "usr_alice");
                if (alice) onUserChange(alice);
                onToggleAdmin(false);
              } else {
                onToggleAdmin(true);
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all border ${
              isAdmin
                ? "bg-blue-50 border-blue-200 text-blue-700 font-semibold shadow-sm"
                : "bg-white border-gray-300 hover:bg-gray-50 text-gray-600 shadow-sm"
            }`}
            id="admin-panel-toggle"
          >
            <Activity className="w-3.5 h-3.5" />
            {isAdmin ? "ADMIN CONSOLE" : "USER VIEW"}
          </button>
        </div>
      </div>
    </header>
  );
}
