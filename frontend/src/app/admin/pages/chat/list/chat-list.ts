import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  HostListener,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { NgIconsModule } from '@ng-icons/core';
import Swal from 'sweetalert2';

import { PaginatedResponse } from '@models/pagination-model';
import { ChatRoom, ChatRoomStatus } from '../model/chat-room.model';
import { ChatMessage } from '../model/chat-message.model';

import { ChatService } from '../service/chat.service';
import { SocketService } from '@core/socket/socket.service';
import { SocketEvents } from '@core/socket/socket.type';
import { RouterLink } from '@angular/router';

interface ChatPaginationParams {
  page: number;
  limit: number;
  search?: string;
  [key: string]: any;
}

@Component({
  standalone: true,
  selector: 'app-chat-list',
  templateUrl: './chat-list.html',
  imports: [CommonModule, NgIconsModule, FormsModule, RouterLink],
})
export class ChatListComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer')
  public messagesContainer?: ElementRef<HTMLDivElement>;

  @ViewChild('roomsContainer')
  public roomsContainer?: ElementRef<HTMLDivElement>;

  public chatService = inject(ChatService);
  public socketService = inject(SocketService);

  public chatRooms: ChatRoom[] = [];
  public selectedRoom: ChatRoom | null = null;
  public messages: ChatMessage[] = [];

  public totalItems = 0;
  public totalPages = 0;

  public isLoading = false;
  public isLoadingMessages = false;
  public isLoadingMore = false;

  public isLoadingMoreRooms = false;
  public hasMoreRooms = true;

  public hasMoreMessages = false;
  public nextCursor: string | null = null;

  public activeMenuId: string | null = null;
  public messageText = '';

  public selectedOrders: any[] = [];

  private subscriptions: Subscription[] = [];

  private searchTimeout: any;

  public params: ChatPaginationParams = {
    page: 1,
    limit: 10,
    search: '',
  };

  constructor(
    private readonly cdr: ChangeDetectorRef,
    private readonly eRef: ElementRef,
  ) {}

  @HostListener('document:click', ['$event'])
  public onClickOutside(event: MouseEvent): void {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.activeMenuId = null;

      this.cdr.detectChanges();
    }
  }

  public ngOnInit(): void {
    this.listenToRooms();
    this.listenToSocketEvents();
    this.fetchChatRooms();
  }

  public ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  private listenToRooms(): void {
    const sub = this.chatService.chatRooms$.subscribe((rooms: ChatRoom[]) => {
      if (!this.params.search?.trim()) {
        this.chatRooms = rooms || [];
      }

      if (this.selectedRoom) {
        const found = this.chatRooms.find((r) => r.id === this.selectedRoom!.id);

        if (found) {
          this.selectedRoom = { ...found };

          this.prepareSelectedOrders();
        } else {
          this.selectedRoom = null;
          this.selectedOrders = [];
          this.messages = [];
        }
      }

      this.cdr.detectChanges();
    });

    this.subscriptions.push(sub);
  }

  private listenToSocketEvents(): void {
    const newRoomSub = this.socketService
      .onEvent<ChatRoom>(SocketEvents.CHAT_ROOM_NEW)
      .subscribe((room) => {
        if (!this.params.search?.trim()) {
          this.chatRooms = [room, ...this.chatRooms];
        }

        this.totalItems++;

        this.cdr.detectChanges();
      });

    const updatedRoomSub = this.socketService
      .onEvent<ChatRoom>(SocketEvents.CHAT_ROOM_UPDATED)
      .subscribe((room) => {
        const index = this.chatRooms.findIndex((r) => r.id === room.id);

        if (index !== -1) {
          this.chatRooms[index] = room;

          this.chatRooms = [...this.chatRooms];
        }

        if (this.selectedRoom?.id === room.id) {
          this.selectedRoom = { ...room };

          this.prepareSelectedOrders();
        }

        this.cdr.detectChanges();
      });

    const messageSub = this.socketService
      .onEvent<ChatMessage>(SocketEvents.CHAT_MESSAGE)
      .subscribe((message) => {
        this.chatService.bumpRoom(message);

        if (!this.selectedRoom || this.selectedRoom.id !== message.roomId) {
          return;
        }

        const exists = this.messages.some((m) => m.id === message.id);

        if (!exists) {
          this.messages = [...this.messages, { ...message }];

          this.cdr.detectChanges();

          this.scrollToBottom(true);
        }
      });

    const presenceSub = this.socketService
      .onEvent<{ id: string; status: ChatRoomStatus }>(SocketEvents.USER_PRESENCE_CHANGED)
      .subscribe((data) => {
        const roomIndex = this.chatRooms.findIndex((r) => r.id === data.id);

        if (roomIndex !== -1) {
          this.chatRooms[roomIndex] = {
            ...this.chatRooms[roomIndex],
            status: data.status,
          };

          this.chatRooms = [...this.chatRooms];
        }

        this.cdr.detectChanges();
      });

    this.subscriptions.push(newRoomSub, updatedRoomSub, messageSub, presenceSub);
  }

  public fetchChatRooms(loadMore = false): void {
    if (this.isLoading || this.isLoadingMoreRooms) {
      return;
    }

    if (loadMore) {
      if (!this.hasMoreRooms) {
        return;
      }

      this.isLoadingMoreRooms = true;
    } else {
      this.isLoading = true;
    }

    this.chatService
      .paginate(this.params)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.isLoadingMoreRooms = false;

          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (res: PaginatedResponse<ChatRoom>) => {
          this.totalItems = res.meta.total;
          this.totalPages = res.meta.totalPages;

          this.hasMoreRooms = this.params.page < this.totalPages;

          const incomingRooms = Array.isArray(res.data) ? res.data : [];

          if (loadMore) {
            const merged = [...this.chatRooms, ...incomingRooms];

            this.chatRooms = merged.filter(
              (room, index, self) => index === self.findIndex((r) => r.id === room.id),
            );
          } else {
            this.chatRooms = incomingRooms;
          }

          this.cdr.detectChanges();
        },

        error: (err: Error) => {
          console.error('FETCH CHAT ROOMS ERROR => ', err);
        },
      });
  }

  public onRoomsScroll(event: Event): void {
    const target = event.target as HTMLDivElement;

    const reachBottom = target.scrollHeight - target.scrollTop - target.clientHeight <= 100;

    if (reachBottom && !this.isLoadingMoreRooms && !this.isLoading && this.hasMoreRooms) {
      this.params.page += 1;

      this.fetchChatRooms(true);
    }
  }

  public selectRoom(room: ChatRoom, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    if (this.isLoadingMessages && this.selectedRoom?.id === room.id) {
      return;
    }

    this.selectedRoom = { ...room };

    this.prepareSelectedOrders();

    this.messages = [];
    this.nextCursor = null;
    this.hasMoreMessages = false;
    this.activeMenuId = null;
    this.messageText = '';
    this.isLoadingMessages = true;

    const selectedRoomId = room.id;

    this.cdr.detectChanges();

    this.chatService
      .getMessages(selectedRoomId)
      .pipe(
        finalize(() => {
          if (this.selectedRoom?.id === selectedRoomId) {
            this.isLoadingMessages = false;

            this.cdr.detectChanges();
          }
        }),
      )
      .subscribe({
        next: (res) => {
          if (this.selectedRoom?.id !== selectedRoomId) {
            return;
          }

          this.messages = Array.isArray(res?.data) ? [...res.data] : [];

          this.nextCursor = res?.nextCursor || null;

          this.hasMoreMessages = !!res?.hasMore;

          this.cdr.detectChanges();

          requestAnimationFrame(() => this.scrollToBottom());
        },

        error: (err: Error) => {
          console.error('GET MESSAGES ERROR => ', err);

          if (this.selectedRoom?.id === selectedRoomId) {
            this.messages = [];
            this.isLoadingMessages = false;

            this.cdr.detectChanges();
          }
        },
      });
  }

  private prepareSelectedOrders(): void {
    if (!this.selectedRoom) {
      this.selectedOrders = [];

      return;
    }

    if (this.selectedRoom.type === 'GENERAL') {
      this.selectedOrders = this.selectedRoom.customer?.orders || [];

      return;
    }

    if (this.selectedRoom.type === 'ORDER' && this.selectedRoom.order) {
      this.selectedOrders = [this.selectedRoom.order];

      return;
    }

    this.selectedOrders = [];
  }

  public loadOlderMessages(): void {
    if (!this.selectedRoom || !this.nextCursor || this.isLoadingMore || !this.hasMoreMessages) {
      return;
    }

    const container = this.messagesContainer?.nativeElement;

    if (!container) {
      return;
    }

    const selectedRoomId = this.selectedRoom.id;

    this.isLoadingMore = true;

    const previousHeight = container.scrollHeight;

    this.chatService
      .getMessages(selectedRoomId, this.nextCursor)
      .pipe(
        finalize(() => {
          if (this.selectedRoom?.id === selectedRoomId) {
            this.isLoadingMore = false;

            this.cdr.detectChanges();
          }
        }),
      )
      .subscribe({
        next: (res) => {
          if (this.selectedRoom?.id !== selectedRoomId) {
            return;
          }

          const merged = [...res.data, ...this.messages];

          const unique = merged.filter((m, i, self) => i === self.findIndex((x) => x.id === m.id));

          this.messages = unique;

          this.nextCursor = res.nextCursor;

          this.hasMoreMessages = res.hasMore;

          this.cdr.detectChanges();

          requestAnimationFrame(() => {
            container.scrollTop = container.scrollHeight - previousHeight;
          });
        },

        error: (err: Error) => {
          console.error(err);
        },
      });
  }

  public onMessagesScroll(event: Event): void {
    const target = event.target as HTMLDivElement;

    if (
      this.messages.length &&
      !this.isLoadingMore &&
      this.hasMoreMessages &&
      target.scrollTop <= 50
    ) {
      this.loadOlderMessages();
    }
  }

  private scrollToBottom(smooth = false): void {
    const container = this.messagesContainer?.nativeElement;

    if (!container) {
      return;
    }

    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    });
  }

  public sendMessage(): void {
    if (!this.selectedRoom || !this.messageText.trim()) {
      return;
    }

    const content = this.messageText.trim();

    this.messageText = '';

    this.chatService.sendMessage(this.selectedRoom.id, content).subscribe({
      error: (err: Error) => {
        console.error('SEND MESSAGE ERROR => ', err);
      },
    });
  }

  public deselectRoom(): void {
    this.selectedRoom = null;
    this.selectedOrders = [];
    this.messages = [];
    this.nextCursor = null;
    this.hasMoreMessages = false;
    this.isLoadingMessages = false;
    this.isLoadingMore = false;
    this.messageText = '';

    this.cdr.detectChanges();
  }

  public toggleMenu(roomId: string, event: Event): void {
    event.stopPropagation();

    this.activeMenuId = this.activeMenuId === roomId ? null : roomId;

    this.cdr.detectChanges();
  }

  public onSearch(term: string): void {
    clearTimeout(this.searchTimeout);

    this.searchTimeout = setTimeout(() => {
      this.params.search = term?.trim() || '';
      this.params.page = 1;

      this.chatRooms = [];
      this.hasMoreRooms = true;

      this.fetchChatRooms();
    }, 300);
  }

  public onDelete(id: string, event: Event): void {
    event.stopPropagation();

    this.activeMenuId = null;

    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this conversation!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff0000',
      cancelButtonColor: '#000000',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        this.chatService.remove(id).subscribe({
          next: () => {
            this.chatRooms = this.chatRooms.filter((room) => room.id !== id);

            if (this.selectedRoom?.id === id) {
              this.deselectRoom();
            }

            this.totalItems--;

            this.cdr.detectChanges();

            Swal.fire({
              title: 'Deleted!',
              text: 'Conversation has been removed.',
              icon: 'success',
              timer: 1500,
              showConfirmButton: false,
            });
          },

          error: (err: Error) => {
            console.error(err);

            Swal.fire('Error', 'Could not delete the conversation.', 'error');
          },
        });
      }
    });
  }

  public onToggleBlock(id: string, event: Event): void {
    event.stopPropagation();

    this.activeMenuId = null;

    const currentRoom = this.chatRooms.find((r) => r.id === id);

    if (!currentRoom) {
      return;
    }

    const isBlocking = !currentRoom.blocked;

    Swal.fire({
      title: isBlocking ? 'Block User?' : 'Unblock User?',
      text: isBlocking
        ? 'This user will no longer be able to send you messages.'
        : 'This user will be able to message you again.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: isBlocking ? '#ff0000' : '#000000',
      confirmButtonText: isBlocking ? 'Yes, block' : 'Yes, unblock',
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        this.chatService.toggleBlock(currentRoom).subscribe({
          next: () => {
            currentRoom.blocked = isBlocking;

            this.chatRooms = [...this.chatRooms];

            if (this.selectedRoom?.id === currentRoom.id) {
              this.selectedRoom = {
                ...this.selectedRoom,
                blocked: isBlocking,
              };
            }

            this.cdr.detectChanges();

            Swal.fire({
              title: 'Updated!',
              text: isBlocking ? 'User has been blocked.' : 'User has been unblocked.',
              icon: 'success',
              timer: 1500,
              showConfirmButton: false,
            });
          },

          error: (err: Error) => {
            console.error(err);

            Swal.fire('Error', 'Action failed.', 'error');
          },
        });
      }
    });
  }
}
