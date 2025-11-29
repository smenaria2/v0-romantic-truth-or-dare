export type IntensityLevel = "friendly" | "romantic" | "hot" | "very_hot"
export type PlayerRole = "host" | "guest"
export type GamePhase = "waiting" | "playing" | "reviewing"

export interface PlayerInfo {
  name: string
  role: PlayerRole
  isOnline: boolean
}

export interface ChatMessage {
  id: string
  senderRole: PlayerRole
  senderName: string
  text: string
  timestamp: number
}

export interface GameState {
  gameCode: string
  intensityLevel: IntensityLevel
  currentTurn: PlayerRole
  phase: GamePhase
  turnHistory: TurnRecord[]
  isTestMode: boolean
  hostName: string
  guestName: string
  chatMessages: ChatMessage[]
}

export interface TurnRecord {
  id: string
  playerRole: PlayerRole
  questionText: string
  isTruth: boolean
  response?: string
  photoData?: string // base64 encoded
  status: "pending" | "answered" | "confirmed" | "rejected"
  timestamp: number
}

export interface P2PMessage {
  type:
    | "game-state"
    | "answer-submitted"
    | "response-confirmed"
    | "response-rejected"
    | "new-question"
    | "custom-question"
    | "partner-connected"
    | "partner-disconnected"
    | "player-info"
    | "chat-message"
    | "ping"
    | "pong"
  payload: any
}
