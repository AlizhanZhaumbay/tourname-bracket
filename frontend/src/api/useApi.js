import { useCallback, useEffect, useState } from 'react'
import { api } from './client'

export function useApi(path, { auth = false } = {}) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setData(await api(path, { auth }))
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [path, auth])

  useEffect(() => {
    reload()
  }, [reload])

  return { data, error, loading, reload, setData }
}
