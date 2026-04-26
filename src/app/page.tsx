'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

export default function Landing() {
  const router = useRouter()

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getUser()
      if (data.user) router.push('/calendar')
    }

    check()
  }, [])

  return (
    <div className="page">

      {/* GLOW BACKGROUND */}
      <div className="glow glow1" />
      <div className="glow glow2" />

      {/* HERO */}
      <div className="hero">

        <h1>Plan your life. Effortlessly.</h1>

        <p>
          A clean calendar built for focus — schedule events, track your week,
          and stay organized without the clutter.
        </p>

        <button onClick={() => router.push('/login')}>
          Get Started
        </button>

        <div className="sub">
          Simple • Fast • Minimal
        </div>

      </div>

      {/* STYLES */}
      <style jsx global>{`
        html, body {
          margin: 0;
          padding: 0;
          overflow: hidden; /* ❌ removes scroll completely */
          background: #0b0f19;
          height: 100%;
        }
      `}</style>

      <style jsx>{`
        .page {
          height: 100vh;
          width: 100vw;
          display: flex;
          justify-content: center;
          align-items: center;

          background: #0b0f19;
          color: white;
          font-family: Arial;

          position: relative;
          overflow: hidden;
        }

        /* GLOW */
        .glow {
          position: absolute;
          width: 600px;
          height: 600px;
          filter: blur(140px);
          opacity: 0.35;
          border-radius: 50%;
          animation: float 10s ease-in-out infinite;
        }

        .glow1 {
          background: #3b82f6;
          top: -150px;
          left: -150px;
        }

        .glow2 {
          background: #a855f7;
          bottom: -150px;
          right: -150px;
          animation-delay: 3s;
        }

        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(25px); }
          100% { transform: translateY(0px); }
        }

        /* HERO */
        .hero {
          text-align: center;
          max-width: 650px;
          z-index: 2;
          padding: 20px;
        }

        h1 {
          font-size: 44px;
          margin-bottom: 12px;
          letter-spacing: -1px;
        }

        p {
          color: #cbd5e1;
          font-size: 16px;
          line-height: 1.6;
          margin-bottom: 22px;
        }

        button {
          padding: 12px 18px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          color: white;

          background: linear-gradient(135deg, #3b82f6, #a855f7);
          transition: 0.2s;
        }

        button:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }

        .sub {
          margin-top: 14px;
          font-size: 12px;
          color: #94a3b8;
          letter-spacing: 1px;
        }

        @media (max-width: 600px) {
          h1 {
            font-size: 30px;
          }

          p {
            font-size: 14px;
          }
        }
      `}</style>

    </div>
  )
}