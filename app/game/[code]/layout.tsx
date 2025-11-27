"use client"

import type React from "react"

import { useEffect } from "react"

export default function GameLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    // Prevent screen from sleeping during gameplay
    const noSleep = require("nosleep.js")
    const wakeLock = new noSleep()

    const handleUserInteraction = () => {
      wakeLock.enable()
    }

    document.addEventListener("click", handleUserInteraction)
    document.addEventListener("touchstart", handleUserInteraction)

    return () => {
      wakeLock.disable()
      document.removeEventListener("click", handleUserInteraction)
      document.removeEventListener("touchstart", handleUserInteraction)
    }
  }, [])

  return children
}
