import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { BaseService } from 'src/app/core/services/base.service';
import { PaginatedResponse } from '@models/pagination-model';
import { ChatRoom, ChatRoomStatus } from '../model/chat-room.model';
import { ChatMessage } from '../model/chat-message.model';

@Injectable({ providedIn: 'root' })
export class ChatService extends BaseService {
  private readonly endpoint = '/admin/chat/rooms';

  private readonly _chatRooms$ = new BehaviorSubject<ChatRoom[]>([]);
  public readonly chatRooms$ = this._chatRooms$.asObservable();

  private isBootstrapped = false;

  public paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<ChatRoom>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ updatedAt: 'DESC' }]),
    };

    return this.getPaginated<ChatRoom>(this.endpoint, finalParams).pipe(
      tap((res: PaginatedResponse<ChatRoom>) => {
        this.setRooms(res.data);
        this.isBootstrapped = true;
      }),
    );
  }

  public sendMessage(roomId: string, content: string): Observable<ChatMessage> {
    return this.create<ChatMessage>(`${this.endpoint}/messages/${roomId}`, {
      content,
    });
  }

  public getMessages(
    roomId: string,
    cursor?: string,
  ): Observable<{
    data: ChatMessage[];
    nextCursor: string | null;
    hasMore: boolean;
  }> {
    const params: any = cursor ? { cursor } : {};

    return this.http.get<{
      data: ChatMessage[];
      nextCursor: string | null;
      hasMore: boolean;
    }>(`${this.baseUrl}${this.endpoint}/messages/${roomId}`, {
      params,
    });
  }

  public remove(id: string): Observable<any> {
    return this.delete(this.endpoint, id).pipe(tap(() => this.removeRoom(id)));
  }

  public toggleBlock(room: ChatRoom): Observable<ChatRoom> {
    return this.patch<ChatRoom>(`${this.endpoint}/block`, room.id, {
      blocked: !room.blocked,
    }).pipe(tap((updatedRoom: ChatRoom) => this.upsertRoom(updatedRoom)));
  }

  public setRooms(rooms: ChatRoom[]): void {
    const current = this._chatRooms$.value;

    if (!this.isBootstrapped) {
      this._chatRooms$.next(this.sortRooms(rooms));
      return;
    }

    const merged = this.mergeRoomArrays(current, rooms);
    this._chatRooms$.next(this.sortRooms(merged));
  }

  public upsertRoom(room: ChatRoom): void {
    const current = this._chatRooms$.value;

    const index = current.findIndex((r) => r.id === room.id);

    let next: ChatRoom[];

    if (index === -1) {
      next = [room, ...current];
    } else {
      const prev = current[index];

      next = [...current];

      next[index] = {
        ...prev,
        ...room,

        customer: room.customer ?? prev.customer,
        order: room.order ?? prev.order,
        assignedStaff: room.assignedStaff ?? prev.assignedStaff,

        messages: room.messages ?? prev.messages,
        createdAt: room.createdAt ?? prev.createdAt,
        updatedAt: room.updatedAt ?? prev.updatedAt,
      };
    }

    this._chatRooms$.next(this.sortRooms(next));
  }

  public updateRoomStatus(id: string, status: ChatRoomStatus): void {
    const updated = this._chatRooms$.value.map((room) => {
      if (room.id === id || room.customerId === id || room.assignedStaffId === id) {
        return { ...room, status };
      }
      return room;
    });

    this._chatRooms$.next(updated);
  }

  public removeRoom(id: string): void {
    const filtered = this._chatRooms$.value.filter((room) => room.id !== id);
    this._chatRooms$.next(filtered);
  }

  public bumpRoom(message: ChatMessage): void {
    const rooms = this._chatRooms$.value;
    const index = rooms.findIndex((r) => r.id === message.roomId);

    if (index === -1) return;

    const room = rooms[index];

    const updated: ChatRoom = {
      ...room,
      updatedAt: message.createdAt || new Date().toISOString(),
    };

    const next = [...rooms];
    next[index] = updated;

    this._chatRooms$.next(this.sortRooms(next));
  }

  private mergeRoomArrays(current: ChatRoom[], incoming: ChatRoom[]): ChatRoom[] {
    const map = new Map<string, ChatRoom>();

    for (const r of current) {
      map.set(r.id, r);
    }

    for (const r of incoming) {
      map.set(r.id, {
        ...map.get(r.id),
        ...r,
      } as ChatRoom);
    }

    return Array.from(map.values());
  }

  private sortRooms(rooms: ChatRoom[]): ChatRoom[] {
    return [...rooms].sort(
      (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime(),
    );
  }
}
