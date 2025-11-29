"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type Peer from "peerjs"
import type { DataConnection } from "peerjs"
import type { P2PMessage, PlayerRole } from "@/lib/p2p-types"

interface UsePeerConnectionProps {
  gameCode: string
  role: PlayerRole
  playerName: string
  onMessage: (message: P2PMessage) => void
  onConnectionChange: (connected: boolean) => void
}

export function usePeerConnection({
  gameCode,
  role,
  playerName,
  onMessage,
  onConnectionChange,
}: UsePeerConnectionProps) {
  const peerRef = useRef<Peer | null>(null)
  const connectionRef = useRef<DataConnection | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const reconnectAttemptsRef = useRef(0)
  const maxReconnectAttempts = 10
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const hostPeerId = `tod-game-${gameCode.toLowerCase()}`
  const guestPeerId = `tod-guest-${gameCode.toLowerCase()}-${Date.now()}`
  const peerId = role === "host" ? hostPeerId : guestPeerId

  const sendMessage = useCallback((message: P2PMessage) => {
    if (connectionRef.current && connectionRef.current.open) {
      connectionRef.current.send(message)
      return true
    }
    return false
  }, [])

  const cleanup = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }
    if (connectionRef.current) {
      connectionRef.current.close()
      connectionRef.current = null
    }
    if (peerRef.current) {
      peerRef.current.destroy()
      peerRef.current = null
    }
    setIsConnected(false)
  }, [])

  useEffect(() => {
    let isMounted = true

    const setupConnection = (conn: DataConnection) => {
      connectionRef.current = conn

      conn.on("open", () => {
        if (!isMounted) return
        console.log("[v0] P2P: Connection opened with", conn.peer)
        setIsConnected(true)
        setError(null)
        reconnectAttemptsRef.current = 0
        onConnectionChange(true)

        // Send player info when connected
        sendMessage({
          type: "player-info",
          payload: { name: playerName, role },
        })

        // Send partner connected message
        sendMessage({ type: "partner-connected", payload: { role, name: playerName } })
      })

      conn.on("data", (data) => {
        if (!isMounted) return
        console.log("[v0] P2P: Received message:", (data as P2PMessage).type)
        onMessage(data as P2PMessage)
      })

      conn.on("close", () => {
        if (!isMounted) return
        console.log("[v0] P2P: Connection closed")
        setIsConnected(false)
        onConnectionChange(false)
        connectionRef.current = null
      })

      conn.on("error", (err) => {
        if (!isMounted) return
        console.error("[v0] P2P Connection Error:", err)
      })
    }

    const connectToHost = (peer: Peer) => {
      if (!isMounted || reconnectAttemptsRef.current >= maxReconnectAttempts) {
        if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
          setError("Could not find partner's game. Please check the code and try again.")
        }
        return
      }

      console.log("[v0] P2P: Attempting to connect to host:", hostPeerId, "Attempt:", reconnectAttemptsRef.current + 1)

      const conn = peer.connect(hostPeerId, { reliable: true })

      conn.on("open", () => {
        setupConnection(conn)
      })

      conn.on("error", (err) => {
        console.error("[v0] P2P: Connection attempt failed:", err)
        reconnectAttemptsRef.current++

        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          // Retry with exponential backoff
          const delay = Math.min(1000 * Math.pow(1.5, reconnectAttemptsRef.current), 5000)
          setError(`Looking for partner... (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})`)

          reconnectTimeoutRef.current = setTimeout(() => {
            if (isMounted && peer && !peer.destroyed) {
              connectToHost(peer)
            }
          }, delay)
        } else {
          setError("Partner not found. Make sure they've created the game and are waiting.")
        }
      })
    }

    const initPeer = async () => {
      try {
        const PeerJS = (await import("peerjs")).default

        cleanup()
        setIsInitializing(true)
        setError(null)

        const peer = new PeerJS(peerId, {
          debug: 1,
          config: {
            iceServers: [
              { urls: "stun:stun.l.google.com:19302" },
              { urls: "stun:stun1.l.google.com:19302" },
              { urls: "stun:stun2.l.google.com:19302" },
              { urls: "stun:stun3.l.google.com:19302" },
              { urls: "stun:stun4.l.google.com:19302" },
            ],
          },
        })

        peerRef.current = peer

        peer.on("open", (id) => {
          if (!isMounted) return
          console.log("[v0] P2P: Peer opened with ID:", id)
          setIsInitializing(false)
          setError(null)

          if (role === "guest") {
            // Guest connects to host with retry logic
            setTimeout(() => connectToHost(peer), 500)
          }
        })

        peer.on("connection", (conn) => {
          if (!isMounted) return
          console.log("[v0] P2P: Incoming connection from", conn.peer)
          setupConnection(conn)
        })

        peer.on("error", (err) => {
          if (!isMounted) return
          console.error("[v0] P2P Peer Error:", err.type, err)

          if (err.type === "unavailable-id") {
            // ID already taken - for host, this means game code conflict
            if (role === "host") {
              setError("Game code already in use. Please try a different code.")
            }
          } else if (err.type === "peer-unavailable") {
            // Only for guests - host not found
            if (role === "guest") {
              reconnectAttemptsRef.current++
              if (reconnectAttemptsRef.current < maxReconnectAttempts) {
                const delay = Math.min(1000 * Math.pow(1.5, reconnectAttemptsRef.current), 5000)
                setError(`Looking for partner... (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})`)
                reconnectTimeoutRef.current = setTimeout(() => {
                  if (isMounted && peer && !peer.destroyed) {
                    connectToHost(peer)
                  }
                }, delay)
              } else {
                setError("Partner not found. Make sure they've created the game and are waiting.")
              }
            }
          } else if (err.type === "network" || err.type === "server-error") {
            setError("Network error. Please check your connection and try again.")
          }
        })

        peer.on("disconnected", () => {
          if (!isMounted) return
          console.log("[v0] P2P: Peer disconnected, attempting reconnect...")
          setError("Connection lost. Reconnecting...")
          if (!peer.destroyed) {
            peer.reconnect()
          }
        })

        peer.on("close", () => {
          if (!isMounted) return
          console.log("[v0] P2P: Peer closed")
          setIsConnected(false)
        })
      } catch (err) {
        console.error("[v0] P2P: Failed to initialize:", err)
        setError("Failed to initialize connection. Please refresh the page.")
        setIsInitializing(false)
      }
    }

    initPeer()

    return () => {
      isMounted = false
      cleanup()
    }
  }, [gameCode, role, peerId, hostPeerId, cleanup, onMessage, onConnectionChange, sendMessage, playerName])

  return {
    isConnected,
    error,
    isInitializing,
    sendMessage,
    cleanup,
  }
}
