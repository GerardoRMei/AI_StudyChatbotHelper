export type Role = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  createdAt: Date;
}
export interface ChatSummary {
  id: string;
  title: string;
  createdAt: string; 
}