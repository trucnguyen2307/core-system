import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  inject,
  signal,
  effect,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ChatService } from './chat.service';
import { SocketService } from '@core/socket/socket.service';
import { SocketEvents } from '@core/socket/socket.type';
import { NgIconsModule } from '@ng-icons/core';
import { AuthService } from '@/auth/auth.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIconsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css'],
  host: { ngSkipHydration: 'true' },
})
export class ChatComponent implements OnInit, OnDestroy {
  private chatService = inject(ChatService);
  private socketService = inject(SocketService);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();
  private zone = inject(NgZone);

  @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

  isOpen = signal<boolean>(false);
  isLoadingRooms = signal<boolean>(false);
  hasLoadedRooms = signal<boolean>(false);
  isLoadingMessages = signal<boolean>(false);

  rooms = signal<any[]>([]);
  messages = signal<any[]>([]);
  currentRoom = signal<any>(null);

  messageContent = '';
  nextCursor: string | null = null;
  hasMore = false;

  isLoggedIn = this.authService.currentUser;

  private shouldAutoScroll = true;

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.socketService.connect();
        this.initSocket();
      } else {
        this.resetChat();
      }
    });

    effect(() => {
      if (!this.shouldAutoScroll) return;
      if (this.messages().length > 0) {
        setTimeout(() => this.scrollToBottom(), 50);
      }
    });
  }

  ngOnInit() {}

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private resetChat() {
    this.rooms.set([]);
    this.messages.set([]);
    this.currentRoom.set(null);
    this.hasLoadedRooms.set(false);
    this.isOpen.set(false);
    this.socketService.disconnect();
  }

  toggleChat() {
    this.isOpen.update((v) => !v);
    if (this.isOpen() && this.isLoggedIn() && !this.hasLoadedRooms()) {
      this.loadRooms();
    }
  }

  loadRooms() {
    this.isLoadingRooms.set(true);

    this.chatService
      .getMyRooms({ page: 1, limit: 15 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.rooms.set(res?.data || []);
          this.isLoadingRooms.set(false);
          this.hasLoadedRooms.set(true);
        },
        error: () => {
          this.isLoadingRooms.set(false);
          this.hasLoadedRooms.set(true);
        },
      });
  }

  selectRoom(room: any) {
    this.currentRoom.set(room);
    this.messages.set([]);
    this.nextCursor = null;
    this.hasMore = false;
    this.loadMessages(room.id);
  }

  backToList() {
    this.currentRoom.set(null);
    this.messages.set([]);
  }

  loadMessages(roomId: string, cursor?: string) {
    this.isLoadingMessages.set(true);

    this.chatService
      .getMessages(roomId, cursor)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const msgs = res?.data || [];

          this.messages.update((prev) => (cursor ? [...msgs, ...prev] : [...msgs]));

          this.nextCursor = res?.nextCursor || null;
          this.hasMore = !!res?.hasMore;

          this.isLoadingMessages.set(false);
        },
        error: () => this.isLoadingMessages.set(false),
      });
  }

  send() {
    const room = this.currentRoom();
    const content = this.messageContent.trim();
    if (!content || !room) return;

    const tempContent = content;
    this.messageContent = '';

    this.shouldAutoScroll = true;

    this.chatService
      .sendMessage(room.id, tempContent)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const newMsg = res?.data || res;
          if (newMsg) this.handleNewMessage(newMsg);
        },
        error: () => {
          this.messageContent = tempContent;
        },
      });
  }

  private initSocket() {
    this.socketService
      .onEvent(SocketEvents.CHAT_MESSAGE)
      .pipe(takeUntil(this.destroy$))
      .subscribe((msg: any) => {
        this.shouldAutoScroll = true;
        this.handleNewMessage(msg);
      });
  }

  private handleNewMessage(msg: any) {
    const room = this.currentRoom();

    if (room && (msg.roomId === room.id || msg.room === room.id)) {
      this.messages.update((prev) => {
        const exists = prev.some((m) => m.id === msg.id);
        return exists ? prev : [...prev, msg];
      });
    }

    this.rooms.update((prevRooms) => {
      return prevRooms.map((r) => {
        if (r.id === (msg.roomId || msg.room)) {
          return { ...r, lastMessage: msg, updatedAt: msg.createdAt };
        }
        return r;
      });
    });
  }

  onScroll() {
    const el = this.myScrollContainer?.nativeElement;
    if (!el) return;

    const isNearTop = el.scrollTop < 80;

    if (!isNearTop || this.isLoadingMessages() || !this.hasMore || !this.currentRoom()) {
      return;
    }

    this.zone.run(() => {
      this.loadMoreMessages();
    });
  }

  loadMoreMessages() {
    const room = this.currentRoom();
    if (!room || !this.nextCursor) return;

    const el = this.myScrollContainer.nativeElement;
    const prevHeight = el.scrollHeight;

    this.shouldAutoScroll = false;
    this.isLoadingMessages.set(true);

    this.chatService
      .getMessages(room.id, this.nextCursor)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const msgs = res?.data || [];

          this.messages.update((prev) => [...msgs, ...prev]);

          this.nextCursor = res?.nextCursor || null;
          this.hasMore = !!res?.hasMore;

          this.isLoadingMessages.set(false);

          setTimeout(() => {
            const newHeight = el.scrollHeight;
            el.scrollTop = newHeight - prevHeight;
          });
        },
        error: () => this.isLoadingMessages.set(false),
      });
  }

  private scrollToBottom() {
    if (!this.myScrollContainer) return;

    const el = this.myScrollContainer.nativeElement;
    el.scrollTo({ top: el.scrollHeight });
  }
}
