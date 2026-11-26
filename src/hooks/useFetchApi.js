import { useCallback, useState } from 'react'

function byteLength(text) {
  return new TextEncoder().encode(text).length
}

export function useFetchApi() {
  const [loading, setLoading] = useState(false)

  const request = useCallback(async ({ url, method, headers, body }) => {
    setLoading(true)
    const startedAt = performance.now()
    try {
      const response = await fetch(url, {
        method,
        headers,
        ...(method === 'POST' && body ? { body } : {}),
      })
      const text = await response.text()
      let payload
      try {
        payload = JSON.parse(text)
      } catch {
        throw new Error('The response is not valid JSON. Check that the URL returns a JSON response.')
      }
      const responseHeaders = Object.fromEntries(response.headers.entries())
      return {
        payload,
        info: {
          status: response.status,
          duration: Math.round(performance.now() - startedAt),
          size: byteLength(text),
          headers: responseHeaders,
        },
      }
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error('Could not reach this URL. It may be blocked by CORS; try a CORS-enabled API or a proxy.')
      }
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  return { request, loading }
}
