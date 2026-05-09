import { Component, OnInit, OnDestroy } from '@angular/core';
import { finalize } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { NgIconsModule } from '@ng-icons/core';
import { Subscription } from 'rxjs';

import { ChatRoom } from '../model/chat-room.model';
import { ChatMessage } from '../model/chat-message.model';
import { PaginatedResponse } from '@models/pagination-model';

import { ChatService } from '../service/chat.service';
import { SocketService } from '@core/socket/socket.service';

import { SocketEvents } from '@core/socket/socket.type';

interface ChatPaginationParams {
  page: number;
  limit: number;
  search?: string;
  [key: string]: any;
}

@Component({
  standalone: true,
  imports: [CommonModule, NgIconsModule],
  selector: 'app-chat-list',
  templateUrl: './chat-list.html',
})
export class ChatListComponent implements OnInit, OnDestroy {
  public chatRooms: ChatRoom[] = [];

  public selectedRoom: ChatRoom | null = null;

  public messages: ChatMessage[] = [];

  public totalItems = 0;

  public totalPages = 0;

  public isLoading = false;

  public isLoadingMessages = false;

  private subscriptions: Subscription[] = [];

  public params: ChatPaginationParams = {
    page: 1,
    limit: 10,
    search: '',
  };

  constructor(
    private readonly chatService: ChatService,
    private readonly socketService: SocketService,
  ) {}

  ngOnInit(): void {
    this.listenToChatRooms();
    this.fetchChatRooms();
    this.listenToSocketEvents();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  private listenToChatRooms(): void {
    const roomsSub = this.chatService.chatRooms$.subscribe((rooms: ChatRoom[]) => {
      this.chatRooms = [...rooms];

      this.sortRooms();

      if (!this.selectedRoom && this.chatRooms.length > 0) {
        this.selectRoom(this.chatRooms[0]);
      }
    });

    this.subscriptions.push(roomsSub);
  }

  private listenToSocketEvents(): void {
    const newRoomSub = this.socketService.onEvent<ChatRoom>(SocketEvents.CHAT_ROOM_NEW).subscribe({
      next: (room: ChatRoom) => {
        this.chatService.upsertRoom(room);

        if (!this.selectedRoom) {
          this.selectRoom(room);
        }

        console.log('New chat room received:', room);
      },
    });

    const updatedRoomSub = this.socketService
      .onEvent<ChatRoom>(SocketEvents.CHAT_ROOM_UPDATED)
      .subscribe({
        next: (updatedRoom: ChatRoom) => {
          this.chatService.upsertRoom(updatedRoom);

          if (this.selectedRoom?.id === updatedRoom.id) {
            this.selectedRoom = {
              ...this.selectedRoom,
              ...updatedRoom,
            };
          }

          console.log('Chat room updated:', updatedRoom);
        },
      });

    const newMessageSub = this.socketService
      .onEvent<ChatMessage>(SocketEvents.CHAT_MESSAGE)
      .subscribe({
        next: (message: ChatMessage) => {
          this.chatService.bumpRoom(message.roomId);

          if (this.selectedRoom?.id === message.roomId) {
            this.messages = [...this.messages, message];
          }

          console.log('New message received:', message);
        },
      });

    this.subscriptions.push(newRoomSub, updatedRoomSub, newMessageSub);
  }

  public fetchChatRooms(): void {
    this.isLoading = true;

    this.chatService
      .paginate(this.params)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res: PaginatedResponse<ChatRoom>) => {
          this.totalItems = res.meta.total;
          this.totalPages = res.meta.totalPages;

          this.chatService.setRooms(res.data);

          if (!this.selectedRoom && res.data.length > 0) {
            this.selectRoom(res.data[0]);
          }
        },
        error: (err: Error) => {
          console.error(err);
        },
      });
  }

  public selectRoom(room: ChatRoom): void {
    this.selectedRoom = room;
  }

  public onPageChange(page: number): void {
    this.params.page = page;
    this.fetchChatRooms();
  }

  public onSearch(term: string): void {
    this.params.search = term;
    this.params.page = 1;
    this.fetchChatRooms();
  }

  public onToggleBlock(id: string): void {
    this.chatService.toggleBlock(id).subscribe({
      next: (updatedRoom: ChatRoom) => {
        this.chatService.upsertRoom(updatedRoom);

        if (this.selectedRoom?.id === id) {
          this.selectedRoom = updatedRoom;
        }
      },
      error: (err: Error) => {
        console.error(err);
      },
    });
  }

  public onDelete(id: string): void {
    const confirmed = confirm('Are you sure you want to delete this conversation?');

    if (!confirmed) return;

    this.chatService.remove(id).subscribe({
      next: () => {
        this.chatService.removeRoom(id);

        this.totalItems -= 1;

        if (this.selectedRoom?.id === id) {
          this.selectedRoom = this.chatRooms.length > 0 ? this.chatRooms[0] : null;

          if (!this.selectedRoom) {
            this.messages = [];
          }
        }
      },
      error: (err: Error) => {
        console.error(err);
      },
    });
  }

  private sortRooms(): void {
    this.chatRooms.sort((a: ChatRoom, b: ChatRoom) => {
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }
}
