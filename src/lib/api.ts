const BACKEND_URL = "http://localhost:8020";

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface MessageData {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  attachments: Attachment[];
  created_at: string;
}

export interface ConversationDetail extends Conversation {
  messages: MessageData[];
}

export interface Attachment {
  id: string;
  filename: string;
  mime_type: string;
  size: number;
  preview_text: string;
}

export interface UserSettings {
  user_name: string;
  assistant_name: string;
  theme: "light" | "dark";
  language: string;
  onboarding_complete: boolean;
}

export async function getSettings(): Promise<UserSettings> {
  const res = await fetch(`${BACKEND_URL}/onboarding/settings`);
  if (!res.ok) throw new Error("Failed to fetch settings");
  return res.json();
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  const res = await fetch(`${BACKEND_URL}/onboarding/settings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
  if (!res.ok) throw new Error("Failed to save settings");
}

export async function listConversations(): Promise<Conversation[]> {
  const res = await fetch(`${BACKEND_URL}/conversations`);
  if (!res.ok) throw new Error("Failed to fetch conversations");
  return res.json();
}

export async function getConversation(id: string): Promise<ConversationDetail> {
  const res = await fetch(`${BACKEND_URL}/conversations/${id}`);
  if (!res.ok) throw new Error("Failed to fetch conversation");
  return res.json();
}

export async function createConversation(
  title?: string,
): Promise<Conversation> {
  const res = await fetch(`${BACKEND_URL}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: title ?? "" }),
  });
  if (!res.ok) throw new Error("Failed to create conversation");
  return res.json();
}

export async function updateConversation(
  id: string,
  data: { title?: string },
): Promise<Conversation> {
  const res = await fetch(`${BACKEND_URL}/conversations/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update conversation");
  return res.json();
}

export async function deleteConversation(id: string): Promise<void> {
  const res = await fetch(`${BACKEND_URL}/conversations/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete conversation");
}

export async function uploadFile(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<Attachment> {
  const formData = new FormData();
  formData.append("file", file);
  const xhr = new XMLHttpRequest();
  return new Promise((resolve, reject) => {
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject(new Error("Upload failed"));
      }
    });
    xhr.addEventListener("error", () => reject(new Error("Upload failed")));
    xhr.open("POST", `${BACKEND_URL}/uploads`);
    xhr.send(formData);
  });
}

export async function pingAi(): Promise<{ status: string; model?: string }> {
  const res = await fetch(`${BACKEND_URL}/ai/ping`, { method: "POST" });
  if (!res.ok) throw new Error("AI unreachable");
  return res.json();
}

export interface Memory {
  id: string;
  content: string;
  category: string;
  conversation_id: string;
  created_at: string;
}

export async function listMemories(): Promise<Memory[]> {
  const res = await fetch(`${BACKEND_URL}/memories`);
  if (!res.ok) throw new Error("Failed to fetch memories");
  return res.json();
}

export async function deleteMemory(id: string): Promise<void> {
  const res = await fetch(`${BACKEND_URL}/memories/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete memory");
}

export async function clearAllMemories(): Promise<void> {
  const res = await fetch(`${BACKEND_URL}/memories`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to clear memories");
}

export async function deleteMemoriesByCategory(category: string): Promise<{ deleted: number }> {
  const res = await fetch(`${BACKEND_URL}/memories?category=${encodeURIComponent(category)}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete memories");
  return res.json();
}

export interface Reminder {
  id: string;
  content: string;
  due_at: string | null;
  created_at: string;
  completed: string | null;
}

export async function listReminders(): Promise<Reminder[]> {
  const res = await fetch(`${BACKEND_URL}/reminders`);
  if (!res.ok) throw new Error("Failed to fetch reminders");
  return res.json();
}

export async function createReminder(content: string, dueAt?: string): Promise<Reminder> {
  const res = await fetch(`${BACKEND_URL}/reminders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, due_at: dueAt ?? null }),
  });
  if (!res.ok) throw new Error("Failed to create reminder");
  return res.json();
}

export async function updateReminder(id: string, data: { content?: string; completed?: boolean }): Promise<Reminder> {
  const res = await fetch(`${BACKEND_URL}/reminders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update reminder");
  return res.json();
}

export async function deleteReminder(id: string): Promise<void> {
  const res = await fetch(`${BACKEND_URL}/reminders/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete reminder");
}
