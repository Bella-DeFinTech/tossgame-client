import { usePublicClient } from 'wagmi'
import { useEffect, useState } from 'react'

export function useContractVerification(address: string) {
  const client = usePublicClient()
  const [isValid, setIsValid] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function verifyContract() {
      if (!client) return
      try {
        const code = await client?.getCode({ address: address as `0x${string}` })
        setIsValid(code !== '0x')
        setError(null)
      } catch (err) {
        setIsValid(false)
        setError('Failed to verify contract')
      }
    }

    verifyContract()
  }, [address, client])

  return { isValid, error }
}