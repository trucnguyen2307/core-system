import { Injectable } from '@angular/core';
import { BaseService } from 'src/app/core/services/base.service';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';

@Injectable({ providedIn: 'root' })
export class ChatService extends BaseService {
  private readonly endpoint = '/chat';

  /**
   * Get list of customer's chat rooms
   */
  getMyRooms(params: {
    page?: number;
    limit?: number;
    search?: string;
  }): Observable<PaginatedResponse<any>> {
    return this.getPaginated<any>(`${this.endpoint}/my-rooms`, params);
  }

  /**
   * Get or create general support room
   */
  getGeneralRoom(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${this.endpoint}/general-room`);
  }

  /**
   * Get or create order support room
   */
  getOrderRoom(orderId: string): Observable<any> {
    // Gọi GET /chat/order-room?orderId=...
    return this.getMany<any>(`${this.endpoint}/order-room`, { orderId });
  }

  /**
   * Get room messages with cursor pagination
   */
  getMessages(roomId: string, cursor?: string): Observable<any> {
    const params: any = { roomId };
    if (cursor) {
      params.cursor = cursor;
    }
    return this.getPaginated<any>(`${this.endpoint}/messages`, params);
  }

  /**
   * Send message to a specific room
   */
  sendMessage(roomId: string, content: string): Observable<any> {
    return this.create<any>(`${this.endpoint}/messages`, {
      roomId,
      content,
    });
  }
}
