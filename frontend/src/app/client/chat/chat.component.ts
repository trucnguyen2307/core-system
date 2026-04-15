import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from './chat.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css'],
})
export class ChatComponent implements OnInit {
  // UI state
  isOpen = false;

  // text message
  message = '';

  // chat list
  messages: any[] = [];

  // user
  user: any = {};

  // voice record
  isRecording = false;
  mediaRecorder: any;
  audioChunks: any[] = [];

  constructor(private chatService: ChatService) {}

  ngOnInit() {
    // ✅ SSR safe localStorage
    if (typeof window !== 'undefined') {
      this.user = JSON.parse(localStorage.getItem('user') || '{}');
    }

    // 📥 realtime message
    // this.chatService.onMessage().subscribe((msg) => {
    //   this.messages.push(msg);
    // });

    // // 📥 load history
    // this.chatService.onLoadMessages().subscribe((msgs) => {
    //   this.messages = msgs;
    // });

    // this.chatService.loadMessages('global');
  }

  // ================= UI =================
  open() {
    this.isOpen = true;
  }

  close() {
    this.isOpen = false;
  }

  // ================= TEXT =================
  send() {
    if (!this.message.trim()) return;

    // this.chatService.sendMessage({
    //   sender: this.user.username || 'guest',
    //   type: 'text',
    //   content: this.message,
    //   roomId: 'global'
    // });

    this.message = '';
  }

  // ================= IMAGE =================
  uploadImage(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    // reader.onload = () => {
    //   this.chatService.sendMessage({
    //     sender: this.user.username || 'guest',
    //     type: 'image',
    //     fileUrl: reader.result,
    //     roomId: 'global'
    //   });
    // };

    reader.readAsDataURL(file);
  }

  // ================= VOICE =================
  async toggleVoice() {
    if (typeof window === 'undefined') return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Trình duyệt không hỗ trợ voice');
      return;
    }

    // start record
    if (!this.isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

        this.mediaRecorder = new MediaRecorder(stream);
        this.audioChunks = [];

        this.mediaRecorder.ondataavailable = (e: any) => {
          this.audioChunks.push(e.data);
        };

        this.mediaRecorder.onstop = () => {
          const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });

          const reader = new FileReader();

          // reader.onload = () => {
          //   this.chatService.sendMessage({
          //     sender: this.user.username || 'guest',
          //     type: 'voice',
          //     fileUrl: reader.result,
          //     roomId: 'global'
          //   });
          // };

          reader.readAsDataURL(audioBlob);
        };

        this.mediaRecorder.start();
        this.isRecording = true;
      } catch (err) {
        console.error(err);
        alert('Không thể truy cập microphone');
      }
    } else {
      this.mediaRecorder.stop();
      this.isRecording = false;
    }
  }
}
