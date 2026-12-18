// Chat session list item
export interface ChatSession {
  sessionId: string
  createdAtTimestamp: number | string | null // Millisecond timestamp, sent by the backend as a string
  /** @deprecated Only used by older servers for compatibility; new code should read createdAtTimestamp */
  createdAt?: string | null
  chatCount: number
  title: string
}

// Chat session list response
export interface ChatSessionsResponse {
  total: number
  list: ChatSession[]
}

// Chat message
export interface ChatMessage {
  createdAtTimestamp: number | string | null // Millisecond timestamp, sent by the backend as a string
  /** @deprecated Only used by older servers for compatibility; new code should read createdAtTimestamp */
  createdAt?: string | null
  chatType: 1 | 2 | 3 // 1 = user, 2 = AI, 3 = parameter description
  content: string
  audioId: string | null
  macAddress: string
}

// User message content (JSON parsing required)
export interface UserMessageContent {
  speaker: string
  content: string
}

// Get chat session list parameters
export interface GetSessionsParams {
  page: number
  limit: number
}

// Audio playback-related
export interface AudioResponse {
  data: string // Audio download ID
}
