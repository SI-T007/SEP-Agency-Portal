import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Message } from '../../../services/chat.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chatbot-wrapper" [class.open]="isOpen">

      <!-- Floating Action Button -->
      <button class="chat-fab" (click)="toggleChat()" [class.active]="isOpen" title="Realtors Assistant">
        <i class="bi" [class.bi-chat-dots-fill]="!isOpen" [class.bi-x-lg]="isOpen"></i>
        <span class="pulse-ring" *ngIf="!isOpen"></span>
      </button>

      <!-- Chat Window -->
      <div class="chat-window">
        <!-- Header -->
        <div class="chat-header p-3 d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2">
            <div class="bot-avatar">
              <i class="bi bi-robot"></i>
            </div>
            <div>
              <h6 class="mb-0 fw-bold text-white">Realtors Assistant</h6>
              <small class="text-white opacity-75">
                <span class="dot-online me-1"></span>Online
              </small>
            </div>
          </div>
          <div class="d-flex gap-1">
            <button class="btn btn-sm clear-btn" (click)="clearChat()" title="Clear chat">
              <i class="bi bi-trash3"></i>
            </button>
            <button class="btn btn-sm close-btn" (click)="toggleChat()">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        <!-- Messages -->
        <div class="chat-messages p-3" #scrollMe>
          <div *ngFor="let msg of messages$ | async"
               class="message-wrapper mb-3"
               [class.user]="msg.sender === 'user'"
               [class.bot]="msg.sender === 'bot'">
            <div *ngIf="msg.sender === 'bot'" class="bot-icon-small me-2">
              <i class="bi bi-robot"></i>
            </div>
            <div class="message-bubble p-3">
              <div class="message-text" [innerHTML]="formatMessage(msg.text)"></div>
              <div class="message-time">{{ msg.timestamp | date:'shortTime' }}</div>
            </div>
          </div>

          <!-- Typing Indicator -->
          <div *ngIf="isTyping$ | async" class="message-wrapper bot mb-3">
            <div class="bot-icon-small me-2"><i class="bi bi-robot"></i></div>
            <div class="message-bubble typing p-3">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
          </div>
        </div>

        <!-- Quick Suggestions -->
        <div class="quick-suggestions px-3 pb-2" *ngIf="(messages$ | async)?.length === 1">
          <span class="suggestion-chip" *ngFor="let s of suggestions" (click)="useSuggestion(s)">{{ s }}</span>
        </div>

        <!-- Input Area -->
        <div class="chat-input-area p-3 border-top">
          <div class="input-group">
            <input type="text"
                   [(ngModel)]="userInput"
                   (keyup.enter)="sendMessage()"
                   class="form-control chat-input"
                   placeholder="Ask about properties..."
                   [disabled]="(isTyping$ | async) ?? false">

            <button class="btn send-btn" (click)="sendMessage()" [disabled]="!userInput.trim() || ((isTyping$ | async) ?? false)">

              <i class="bi bi-send-fill"></i>
            </button>
          </div>
          <p class="powered-by text-center mb-0">⚡ Powered by Realtors Portal</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chatbot-wrapper {
      position: fixed; bottom: 30px; right: 30px; z-index: 9999;
    }

    /* FAB */
    .chat-fab {
      width: 60px; height: 60px; border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none; color: white; font-size: 1.5rem;
      cursor: pointer; transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 4px 20px rgba(102, 126, 234, 0.5);
      display: flex; align-items: center; justify-content: center;
      position: relative;
    }
    .chat-fab:hover { transform: scale(1.12); }
    .chat-fab.active { transform: rotate(90deg); }

    .pulse-ring {
      position: absolute; border: 3px solid rgba(102, 126, 234, 0.6);
      border-radius: 50%; top: -6px; left: -6px; right: -6px; bottom: -6px;
      animation: pulse 2s ease-out infinite;
    }
    @keyframes pulse {
      0% { transform: scale(1); opacity: 0.8; }
      100% { transform: scale(1.4); opacity: 0; }
    }

    /* Window */
    .chat-window {
      position: absolute; bottom: 75px; right: 0;
      width: 370px; height: 560px; border-radius: 20px;
      background: #fff; display: flex; flex-direction: column;
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
      transform: translateY(20px) scale(0.9); opacity: 0; pointer-events: none;
      transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
    }
    .open .chat-window { transform: translateY(0) scale(1); opacity: 1; pointer-events: all; }

    /* Header */
    .chat-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      flex-shrink: 0;
    }
    .bot-avatar {
      width: 42px; height: 42px;
      background: rgba(255,255,255,0.2); border-radius: 12px;
      display: flex; align-items: center; justify-content: center; font-size: 1.3rem; color: white;
    }
    .dot-online {
      display: inline-block; width: 8px; height: 8px;
      border-radius: 50%; background: #68d391; animation: blink 2s infinite;
    }
    @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
    .clear-btn, .close-btn {
      color: rgba(255,255,255,0.8); padding: 4px 8px;
    }
    .clear-btn:hover, .close-btn:hover { color: white; background: rgba(255,255,255,0.15); border-radius: 8px; }

    /* Messages */
    .chat-messages { flex: 1; overflow-y: auto; background: #f7f8fc; scroll-behavior: smooth; }
    .message-wrapper { display: flex; align-items: flex-end; }
    .message-wrapper.user { flex-direction: row-reverse; }
    .message-wrapper.bot { flex-direction: row; }

    .bot-icon-small {
      width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex; align-items: center; justify-content: center;
      color: white; font-size: 0.75rem;
    }

    .message-bubble {
      max-width: 82%; border-radius: 16px; font-size: 0.875rem; line-height: 1.5; position: relative;
    }
    .user .message-bubble {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white; border-bottom-right-radius: 4px;
    }
    .bot .message-bubble {
      background: white; color: #4a5568;
      border-bottom-left-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }

    .message-text ::ng-deep strong { font-weight: 700; }
    .message-text ::ng-deep br { line-height: 2; }

    .message-time { font-size: 0.68rem; opacity: 0.6; margin-top: 4px; text-align: right; }

    /* Typing */
    .typing { min-width: 60px; }
    .dot {
      display: inline-block; width: 7px; height: 7px; border-radius: 50%;
      background: #a0aec0; margin-right: 3px; animation: wave 1.3s linear infinite;
    }
    .dot:nth-child(2) { animation-delay: -1.1s; }
    .dot:nth-child(3) { animation-delay: -0.9s; }
    @keyframes wave {
      0%, 60%, 100% { transform: initial; }
      30% { transform: translateY(-6px); }
    }

    /* Suggestions */
    .quick-suggestions { display: flex; flex-wrap: wrap; gap: 6px; }
    .suggestion-chip {
      background: white; border: 1px solid #e2e8f0; border-radius: 20px;
      padding: 4px 12px; font-size: 0.78rem; color: #667eea; cursor: pointer;
      transition: all 0.2s;
    }
    .suggestion-chip:hover { background: #667eea; color: white; border-color: #667eea; }

    /* Input */
    .chat-input {
      border: 1.5px solid #e2e8f0; border-radius: 12px 0 0 12px;
      font-size: 0.875rem; padding: 10px 15px;
    }
    .chat-input:focus { box-shadow: none; border-color: #667eea; }
    .send-btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white; border-radius: 0 12px 12px 0; padding: 10px 15px;
    }
    .send-btn:hover { opacity: 0.9; }
    .send-btn:disabled { opacity: 0.5; }
    .powered-by { font-size: 0.68rem; color: #a0aec0; margin-top: 6px; }

    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
  `]
})
export class ChatbotComponent implements AfterViewChecked {
  @ViewChild('scrollMe') private scrollMe!: ElementRef;

  isOpen = false;
  userInput = '';
  messages$;
  isTyping$;

  suggestions = [
    '🏠 Show properties for rent',
    '💰 Best deals under budget',
    '🏙️ Properties in Karachi',
    '🤔 How to buy a property?'
  ];

  constructor(private chatService: ChatService) {
    this.messages$ = this.chatService.messages$;
    this.isTyping$ = this.chatService.isTyping$;
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) setTimeout(() => this.scrollToBottom(), 100);
  }

  sendMessage() {
    const text = this.userInput.trim();
    if (text) {
      this.chatService.sendMessage(text);
      this.userInput = '';
    }
  }

  useSuggestion(text: string) {
    // Strip emoji prefix for cleaner message
    const clean = text.replace(/^[\u{1F000}-\u{1FFFF}\u{2600}-\u{26FF}\s]+/u, '').trim();
    this.chatService.sendMessage(clean);
  }

  clearChat() {
    this.chatService.clearChat();
  }

  formatMessage(text: string): string {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')  // bold
      .replace(/\*(.*?)\*/g, '<em>$1</em>')              // italic
      .replace(/\n/g, '<br>');                           // newlines
  }

  private scrollToBottom() {
    try {
      this.scrollMe.nativeElement.scrollTop = this.scrollMe.nativeElement.scrollHeight;
    } catch (e) {}
  }
}
