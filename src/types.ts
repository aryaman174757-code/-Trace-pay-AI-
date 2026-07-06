export interface User {
  user_id: string;
  name: string;
  email: string;
  balance: number;
  role: "user" | "admin" | "scammer" | "victim";
  isFlagged: boolean;
}

export interface Transaction {
  transaction_id: string;
  sender_id: string;
  sender_name: string;
  receiver_id: string;
  receiver_name: string;
  amount: number;
  timestamp: string;
  risk_score: number; // 0-100
  status: "completed" | "frozen" | "pending";
  risk_factors: string[];
  packet_count: number;
}

export interface PacketJourneyStep {
  timestamp: string;
  action: string;
  from_name: string;
  to_name: string;
  location: string;
  ip: string;
  device: string;
  risk_score: number;
}

export interface Packet {
  packet_id: string;
  packet_value: number;
  owner_id: string;
  owner_name: string;
  location: string;
  ip: string;
  device: string;
  journey: PacketJourneyStep[];
  security_status: "safe" | "suspicious" | "frozen";
  transaction_id: string;
}

export interface Block {
  index: number;
  timestamp: string;
  packet_id: string;
  action: string;
  details: string;
  previous_hash: string;
  hash: string;
  nonce: number;
}

export interface SystemStats {
  totalTransactions: number;
  totalVolume: number;
  averageRiskScore: number;
  frozenVolume: number;
  activeAlertsCount: number;
  packetCount: number;
  riskBreakdown: {
    safe: number;       // 0-30
    medium: number;     // 31-70
    high: number;       // 71-100
  };
  geographicThreats: {
    city: string;
    country: string;
    riskLevel: "Low" | "Medium" | "High";
    alertCount: number;
    coords: { x: number; y: number }; // Percentage coordinate for UI canvas map
  }[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}
