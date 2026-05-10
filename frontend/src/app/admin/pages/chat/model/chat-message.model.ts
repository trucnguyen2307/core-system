import { SenderRole } from './chat-room.model';

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderRole: SenderRole;
  content: string;
  createdAt: Date | string;
}
