import { useState } from 'react'
import { supabase } from './supabase'

function Auth({ onLogin, onBack }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async () => {
    setLoading(true)
    setMessage('')

    if (isSignup) {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage(error.message)
      else setMessage('✅ Account created! Check your email to confirm, then sign in.')
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.message)
      else onLogin(data.user)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-green-950 text-white flex flex-col">
      <header className="flex items-center px-6 py-4 border-b border-green-800">
        <button onClick={onBack} className="text-green-400 mr-4 text-lg">← Back</button>
        <h1 className="text-xl font-bold text-green-400">🌿 Iowa Nature Watch</h1>
      </header>
      <div className="flex flex-col items-center justify-center flex-1 px-6">
      <h1 className="text-3xl font-bold text-green-400 mb-2">🌿 Iowa Nature Watch</h1>
      <p className="text-green-500 mb-8">{isSignup ? 'Create an account' : 'Sign in to your account'}</p>

      <div className="bg-green-900 rounded-2xl p-8 w-full max-w-md flex flex-col gap-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="bg-green-800 text-white placeholder-green-500 px-4 py-3 rounded-xl outline-none"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="bg-green-800 text-white placeholder-green-500 px-4 py-3 rounded-xl outline-none"
        />

        {message && (
          <p className="text-yellow-300 text-sm">{message}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-green-500 hover:bg-green-400 text-green-950 font-bold py-3 rounded-full"
        >
          {loading ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
        </button>

        <button
          onClick={() => { setIsSignup(!isSignup); setMessage('') }}
          className="text-green-400 text-sm text-center"
        >
          {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
        </button>
        </div>
      </div>
    </div>
  )
}

export default Auth