'use client'

import { useRouter } from 'next/navigation'

export default function Error({
  reset,
}: {
  reset: () => void
}) {
  const router = useRouter()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-900 text-white">
      <div className="text-center space-y-6">
        <h1 className="text-6xl font-bold text-red-500">Oops!</h1>
        <h2 className="text-2xl">Something went wrong</h2>
        <p className="text-zinc-400 max-w-md mx-auto">
          Sorry, an error occurred. You can use the buttons below to try again or return to the dashboard.
        </p>
        <div className="flex gap-4 justify-center mt-8">
          <button
            onClick={() => reset()}
            className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}