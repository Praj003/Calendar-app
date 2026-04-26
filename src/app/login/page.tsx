'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function Login() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleAuth = async () => {
    setLoading(true)

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email,
        password
      })

      if (error) {
        alert(error.message)
      } else {
        alert('Account created! You can now log in.')
        setIsSignUp(false)
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        alert(error.message)
      } else {
        router.push('/calendar')
      }
    }

    setLoading(false)
  }

  return (
    <div className="page">

      <div className="card">

        <div className="title">
          {isSignUp ? 'Create Account' : 'Welcome Back'}
        </div>

        <div className="subtitle">
          {isSignUp
            ? 'Start organizing your schedule'
            : 'Sign in to continue'}
        </div>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={handleAuth} disabled={loading}>
          {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Login'}
        </button>

        <p className="toggle">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <span onClick={() => setIsSignUp(false)}>Login</span>
            </>
          ) : (
            <>
              Don’t have an account?{' '}
              <span onClick={() => setIsSignUp(true)}>Sign up</span>
            </>
          )}
        </p>

      </div>

      <style jsx>{`
        .page {
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;

          /* SAME MODERN BACKGROUND AS LANDING */
          background: radial-gradient(circle at top, #eef2ff, #f8fafc);
          font-family: Arial;
          overflow: hidden;
        }

        .card {
          width: 360px;
          padding: 28px;

          /* GLASS EFFECT (no harsh white box) */
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: blur(12px);

          border-radius: 16px;
          border: 1px solid rgba(255,255,255,0.4);

          box-shadow: 0 20px 50px rgba(0,0,0,0.08);

          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .title {
          font-size: 22px;
          font-weight: 600;
        }

        .subtitle {
          font-size: 13px;
          color: #666;
          margin-bottom: 6px;
        }

        input {
          padding: 12px;
          border-radius: 10px;
          border: 1px solid #e5e7eb;
          outline: none;
          font-size: 14px;
          background: white;
        }

        input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37,99,235,0.15);
        }

        button {
          padding: 12px;
          border-radius: 10px;
          border: none;
          cursor: pointer;

          background: linear-gradient(135deg, #2563eb, #4f46e5);
          color: white;

          font-size: 14px;
          font-weight: 500;

          transition: 0.2s ease;
        }

        button:hover {
          transform: translateY(-1px);
        }

        button:disabled {
          opacity: 0.6;
        }

        .toggle {
          font-size: 13px;
          text-align: center;
          color: #666;
          margin-top: 6px;
        }

        .toggle span {
          color: #2563eb;
          cursor: pointer;
          font-weight: 500;
        }

        .toggle span:hover {
          text-decoration: underline;
        }
      `}</style>

    </div>
  )
}