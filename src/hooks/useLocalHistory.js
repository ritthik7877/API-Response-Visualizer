import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'response-history'
const MAX_ENTRIES = 10

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved.slice(0, MAX_ENTRIES) : []
  } catch {
    return []
  }
}

export function useLocalHistory() {
  const [history, setHistory] = useState(readHistory)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    } catch {
      // History is a convenience; it does not block the current session.
    }
  }, [history])

  const addHistory = useCallback((entry) => {
    setHistory((current) => [
      { ...entry, id: `${Date.now()}-${Math.random()}` },
      ...current.filter((item) => item.text !== entry.text),
    ].slice(0, MAX_ENTRIES))
  }, [])

  return { history, addHistory }
}
