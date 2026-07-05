const WS_URL = "ws://localhost:8020/ws/chat";

export type WsMessageType = "token" | "done" | "error";
export type WsErrorCode = "lm_studio_unavailable" | "model_not_found" | "invalid_message";

export interface WsTokenMessage {
  type: "token";
  content: string;
  conversation_id?: string;
}

export interface WsDoneMessage {
  type: "done";
  conversation_id: string;
  message_id: string;
}

export interface WsErrorMessage {
  type: "error";
  code: WsErrorCode;
  message: string;
}

export type WsMessage = WsTokenMessage | WsDoneMessage | WsErrorMessage;

export interface AttachmentData {
  id: string;
  filename: string;
  mime_type: string;
  size: number;
  preview_text: string;
}

export interface SendMessage {
  type: "message";
  conversation_id: string;
  content: string;
  attachments: AttachmentData[];
}

export type WsEventHandler = {
  onToken?: (token: string, convId?: string) => void;
  onDone?: (convId: string, msgId: string) => void;
  onError?: (code: WsErrorCode, message: string) => void;
  onConnectionChange?: (connected: boolean) => void;
};

export class ChatWebSocket {
  private ws: WebSocket | null = null;
  private handlers: WsEventHandler;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 2000;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = true;
  private url: string;

  constructor(handlers: WsEventHandler, url: string = WS_URL) {
    this.handlers = handlers;
    this.url = url;
  }

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN) return;
    this.shouldReconnect = true;
    this.handlers.onConnectionChange?.(false);
    try {
      this.ws = new WebSocket(this.url);
    } catch {
      this.handlers.onConnectionChange?.(false);
      this.scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.handlers.onConnectionChange?.(true);
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as WsMessage;
        switch (data.type) {
          case "token":
            this.handlers.onToken?.(data.content, data.conversation_id);
            break;
          case "done":
            this.handlers.onDone?.(data.conversation_id, data.message_id);
            break;
          case "error":
            this.handlers.onError?.(data.code, data.message);
            break;
        }
      } catch {
        // Ignore malformed messages
      }
    };

    this.ws.onclose = () => {
      this.handlers.onConnectionChange?.(false);
      this.scheduleReconnect();
    };

    this.ws.onerror = () => {
      this.handlers.onConnectionChange?.(false);
    };
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    this.handlers.onConnectionChange?.(false);
  }

  send(data: SendMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
      return true;
    }
    return false;
  }

  private scheduleReconnect() {
    if (!this.shouldReconnect) return;
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
    this.reconnectAttempts++;
    const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000);
    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}
