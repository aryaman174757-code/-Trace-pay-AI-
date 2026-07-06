import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User as UserIcon, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { ChatMessage } from "../types";

interface AIAssistantProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isLoading: boolean;
}

export default function AIAssistant({ messages, onSendMessage, isLoading }: AIAssistantProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of terminal
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const textToSend = inputText;
    setInputText("");
    await onSendMessage(textToSend);
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (isLoading) return;
    await onSendMessage(prompt);
  };

  const QUICK_PROMPTS = [
    "Is my transfer to Scam Wallet safe?",
    "How does digital packetization prevent money laundering?",
    "Analyze the current system threat level."
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col h-[480px]" id="ai-assistant-root">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3.5 mb-4">
        <div className="flex items-center gap-2">
          <div className="bg-blue-50 p-1.5 rounded-lg border border-blue-100">
            <Sparkles className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#111827] font-sans flex items-center gap-1.5">
              TracePay AI Copilot Analyst
            </h3>
            <p className="text-[10px] text-gray-400 font-mono font-semibold">
              MODEL: GEMINI-3.5-FLASH // SECURE AUDITING PROTOCOL
            </p>
          </div>
        </div>

        <span className="bg-emerald-50 text-emerald-700 text-[9px] px-2 py-0.5 rounded border border-emerald-100 font-mono tracking-wider uppercase font-semibold">
          ONLINE
        </span>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 text-xs font-mono max-w-[85%] ${
              msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar icon */}
            <div
              className={`p-2 rounded-lg shrink-0 border ${
                msg.sender === "user"
                  ? "bg-gray-100 border-gray-200 text-gray-700"
                  : "bg-blue-50 border-blue-100 text-blue-600"
              }`}
            >
              {msg.sender === "user" ? <UserIcon className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            {/* Message bubble */}
            <div
              className={`p-3 rounded-xl border leading-relaxed text-gray-800 font-sans ${
                msg.sender === "user"
                  ? "bg-blue-50/50 border-blue-100"
                  : "bg-gray-50 border-gray-200"
              }`}
            >
              <div className="markdown-body whitespace-pre-line">{msg.text}</div>
              <span className="text-[8px] text-gray-400 block mt-1.5 text-right font-mono">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3 text-xs font-mono">
            <div className="bg-blue-50 border border-blue-100 text-blue-600 p-2 rounded-lg shrink-0">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-gray-50 border border-gray-200 p-3.5 rounded-xl flex items-center gap-2">
              <span className="text-gray-500 font-mono text-[11px] animate-pulse">
                Auditing transaction streams and trace logs...
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick click prompts */}
      {messages.length === 1 && !isLoading && (
        <div className="mb-4">
          <p className="text-[10px] text-gray-400 font-mono uppercase tracking-wider mb-2 font-semibold">
            Suggested Forensic Inquiries
          </p>
          <div className="flex flex-col gap-1.5">
            {QUICK_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleQuickPrompt(prompt)}
                className="text-[11px] text-gray-600 hover:text-blue-600 hover:bg-blue-50/20 bg-white border border-gray-300 hover:border-blue-300 text-left px-3 py-2 rounded-lg transition-all shadow-xs cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask AI Copilot: 'Is Alice's transaction secure?'..."
          className="flex-1 bg-white border border-gray-300 text-gray-900 rounded-lg px-4 py-2 text-xs font-mono focus:outline-none focus:border-blue-500 font-sans shadow-sm"
          id="ai-chat-input-box"
        />
        <button
          type="submit"
          disabled={isLoading || !inputText.trim()}
          className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg flex items-center justify-center transition-all disabled:opacity-50 cursor-pointer shadow-sm"
          id="ai-send-message-btn"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
