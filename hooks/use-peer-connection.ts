"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type Peer from "peerjs"
import type { DataConnection } from "peerjs"
import type { P2PMessage, PlayerRole } from "@/lib/p2p-types"

interface UsePeerConnectionProps {
  gameCode: string
  role: PlayerRole
  onMessage: (message: P2PMessage) => void
  onConnectionChange: (connected: boolean) => void
}

export function usePeerConnection({ gameCode, role, onMessage, onConnectionChange }: UsePeerConnectionProps) {
  const peerRef = useRef<Peer | null>(null)
  const connectionRef = useRef<DataConnection | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const peerId = role === "host" ? `tod-${gameCode}` : `tod-guest-${gameCode}-${Date.now()}`
  const hostPeerId = `tod-${gameCode}`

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
    // Dynamic import of PeerJS to avoid SSR issues
    const initPeer = async () => {
      const PeerJS = (await import("peerjs")).default

      cleanup()

      const peer = new PeerJS(peerId, {
        debug: 0,
        config: {
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }],
        },
      })

      peerRef.current = peer

      peer.on("open", (id) => {
        console.log("[v0] P2P: Connected as", id)
        setError(null)

        if (role === "guest") {
          // Guest connects to host
          const conn = peer.connect(hostPeerId, { reliable: true })
          setupConnection(conn)
        }
      })

      peer.on("connection", (conn) => {
        console.log("[v0] P2P: Incoming connection from", conn.peer)
        setupConnection(conn)
      })

      peer.on("error", (err) => {
        console.error("[v0] P2P Error:", err)
        if (err.type === "peer-unavailable") {
          setError("Partner not found. Make sure they've created the game.")
        } else if (err.type === "unavailable-id") {
          setError("Game code already in use. Try a different code.")
        } else {
          setError(`Connection error: ${err.type}`)
        }
      })

      peer.on("disconnected", () => {
        console.log("[v0] P2P: Disconnected, attempting reconnect...")
        if (!peer.destroyed) {
          peer.reconnect()
        }
      })
    }

    const setupConnection = (conn: DataConnection) => {
      connectionRef.current = conn

      conn.on("open", () => {
        console.log("[v0] P2P: Connection opened")
        setIsConnected(true)
        setError(null)
        onConnectionChange(true)

        // Send partner connected message
        if (role === "guest") {
          sendMessage({ type: "partner-connected", payload: { role: "guest" } })
        }
      })

      conn.on("data", (data) => {
        console.log("[v0] P2P: Received", data)
        onMessage(data as P2PMessage)
      })

      conn.on("close", () => {
        console.log("[v0] P2P: Connection closed")
        setIsConnected(false)
        onConnectionChange(false)
      })

      conn.on("error", (err) => {
        console.error("[v0] P2P Connection Error:", err)
        setError("Connection lost. Please refresh.")
      })
    }

    initPeer()

    return cleanup
  }, [gameCode, role, peerId, hostPeerId, cleanup, onMessage, onConnectionChange, sendMessage])

  return {
    isConnected,
    error,
    sendMessage,
    cleanup,
  }
}
