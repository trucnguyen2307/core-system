import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import { BaseService } from 'src/app/core/services/base.service';

import { PaginatedResponse } from '@models/pagination-model';

import { ChatRoom } from '../model/chat-room.model';

@Injectable({ providedIn: 'root' })
export class ChatService extends BaseService {
  private readonly endpoint = '/admin/chat';

  private readonly _chatRooms$ = new BehaviorSubject<ChatRoom[]>([]);

  public readonly chatRooms$ = this._chatRooms$.asObservable();

  paginate(params: {
    page?: number;
    limit?: number;
    [key: string]: any;
  }): Observable<PaginatedResponse<ChatRoom>> {
    const finalParams = {
      ...params,
      orderBy: JSON.stringify([{ updatedAt: 'DESC' }]),
    };

    return this.getPaginated<ChatRoom>(this.endpoint + '/rooms', finalParams).pipe(
      tap((res: PaginatedResponse<ChatRoom>) => {
        this.setRooms(res.data);
      }),
    );
  }

  getById(id: string): Observable<ChatRoom> {
    return this.getOne<ChatRoom>(this.endpoint, id);
  }

  remove(id: string): Observable<{
    id: string;
    softDeleted?: boolean;
    hardDeleted?: boolean;
  }> {
    return this.delete<{
      id: string;
      softDeleted?: boolean;
      hardDeleted?: boolean;
    }>(this.endpoint, id).pipe(
      tap(() => {
        this.removeRoom(id);
      }),
    );
  }

  toggleBlock(id: string): Observable<ChatRoom> {
    return this.patch<ChatRoom>('/admin/ChatRooms/block', id, {}).pipe(
      tap((updatedRoom: ChatRoom) => {
        this.upsertRoom(updatedRoom);
      }),
    );
  }

  setRooms(rooms: ChatRoom[]): void {
    const sortedRooms = this.sortRooms([...rooms]);

    this._chatRooms$.next(sortedRooms);
  }

  upsertRoom(room: ChatRoom): void {
    const currentRooms = this._chatRooms$.value;

    const exists = currentRooms.some((item: ChatRoom) => item.id === room.id);

    let updatedRooms: ChatRoom[];

    if (exists) {
      updatedRooms = currentRooms.map((item: ChatRoom) =>
        item.id === room.id
          ? {
              ...item,
              ...room,
            }
          : item,
      );
    } else {
      updatedRooms = [room, ...currentRooms];
    }

    this._chatRooms$.next(this.sortRooms(updatedRooms));
  }

  removeRoom(id: string): void {
    const currentRooms = this._chatRooms$.value;

    const updatedRooms = currentRooms.filter((room: ChatRoom) => room.id !== id);

    this._chatRooms$.next(updatedRooms);
  }

  bumpRoom(roomId: string): void {
    const currentRooms = this._chatRooms$.value;

    const room = currentRooms.find((item: ChatRoom) => item.id === roomId);

    if (!room) return;

    const updatedRoom: ChatRoom = {
      ...room,
      updatedAt: new Date().toISOString(),
    };

    const filteredRooms = currentRooms.filter((item: ChatRoom) => item.id !== roomId);

    this._chatRooms$.next([updatedRoom, ...filteredRooms]);
  }

  clearRooms(): void {
    this._chatRooms$.next([]);
  }

  private sortRooms(rooms: ChatRoom[]): ChatRoom[] {
    return rooms.sort(
      (a: ChatRoom, b: ChatRoom) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }
}
