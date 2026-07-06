import React from "react";
import { Server, ShieldCheck, Database, Link as LinkIcon, Cpu, AlertTriangle } from "lucide-react";
import { Block } from "../types";

interface BlockchainLedgerProps {
  blocks: Block[];
}

export default function BlockchainLedger({ blocks }: BlockchainLedgerProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm" id="blockchain-ledger-root">
      {/* Integrity HUD */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-6">
        <div>
          <h3 className="text-md font-bold text-[#111827] flex items-center gap-2 font-sans">
            <Database className="w-4 h-4 text-blue-600" />
            Immutable Packet Ledger Blockchain
          </h3>
          <p className="text-xs text-gray-500 mt-0.5 font-sans">
            Cryptographic storage of packet histories. Validates sequence and prevents database manipulation.
          </p>
        </div>

        {/* Status Indicator */}
        <div className="bg-blue-50 text-blue-700 border border-blue-100 px-4 py-2 rounded-xl flex items-center gap-2 font-mono text-xs">
          <ShieldCheck className="w-5 h-5 text-blue-600 animate-pulse" />
          <div>
            <p className="font-bold text-[10px] tracking-widest text-blue-500">BLOCKCHAIN INTEGRITY</p>
            <p className="text-[#111827] text-[11px] font-bold">SECURED & VERIFIED (NONCE STAMPED)</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-500 font-sans mb-6 leading-relaxed">
        Every packet minting, transfer, freeze, or scammer forward triggers a block commit with SHA-256 links back to the previous transaction state.
      </p>

      {/* Blocks Chain List */}
      <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
        {blocks.length === 0 ? (
          <div className="py-12 border border-dashed border-gray-200 rounded-lg text-center flex flex-col items-center justify-center">
            <Server className="w-8 h-8 text-gray-400 mb-2 animate-pulse" />
            <p className="text-gray-500 text-xs font-mono">Genesis ledger pending transaction initialization</p>
          </div>
        ) : (
          blocks.map((block, i) => (
            <div
              key={block.index}
              className="bg-gray-50/50 border border-gray-200 rounded-xl p-4 font-mono text-xs text-gray-600 relative group hover:border-blue-500/30 transition-all shadow-xs"
            >
              {/* Linked Chain Visual Line */}
              {i < blocks.length - 1 && (
                <div className="absolute left-1/2 bottom-[-16px] -translate-x-1/2 w-0.5 h-4 bg-gray-200 pointer-events-none flex items-center justify-center">
                  <LinkIcon className="w-3 h-3 text-gray-400" />
                </div>
              )}

              {/* Header */}
              <div className="flex justify-between items-start border-b border-gray-100 pb-2 mb-2 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="bg-white text-blue-600 px-2 py-0.5 rounded border border-gray-200 font-bold">
                    BLOCK #{block.index}
                  </span>
                  <span className="text-[10px] text-gray-450">
                    {new Date(block.timestamp).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-gray-400">NONCE:</span>
                  <span className="bg-white px-1.5 py-0.5 rounded text-gray-800 border border-gray-200 font-bold">
                    {block.nonce}
                  </span>
                </div>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-2.5">
                <div>
                  <p className="text-[10px] text-gray-400 font-semibold">FORENSIC SIGNAL</p>
                  <p className="font-bold text-[#111827] uppercase">{block.action}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-semibold">PACKET SERIAL</p>
                  <p className="font-bold text-gray-700">{block.packet_id}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-semibold">ACTION DETAILS</p>
                  <p className="text-gray-600 text-[11px] leading-relaxed">{block.details}</p>
                </div>
              </div>

              {/* Cryptographic Hashes */}
              <div className="space-y-1 bg-white p-2.5 rounded-lg border border-gray-200 text-[10px]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-450">PREV HASH:</span>
                  <span className="text-gray-500 truncate max-w-[400px] select-all" title={block.previous_hash}>
                    {block.previous_hash}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-emerald-600">CURR HASH:</span>
                  <span className="text-emerald-700 font-bold truncate max-w-[400px] select-all" title={block.hash}>
                    {block.hash}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
