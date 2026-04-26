'use client'

import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

export default function Sidebar({ user }: { user: any }) {
  const router = useRouter()

  const signOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="sidebar">

      <h2 className="logo" onClick={() => router.push('/calendar')}>
        📅 Calendar
      </h2>

      <p className="email">{user?.email}</p>

      <div className="nav">

        <button onClick={() => router.push('/account')}>
          Account
        </button>

        <button onClick={() => router.push('/calendar')}>
          Month View
        </button>

        <button onClick={() => router.push('/calendar/week')}>
          Week View
        </button>

        <button className="logout" onClick={signOut}>
        Sign Out
        </button>

      </div>

      <style jsx>{`
        .sidebar {
          width: 240px;
          border-right: 1px solid #e5e5e5;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #fafafa;
        }

        .logo {
          cursor: pointer;
          margin: 0;
        }

        .email {
          font-size: 12px;
          color: gray;
          margin-bottom: 8px;
        }

        .nav {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        button {
          padding: 10px;
          border: none;
          background: transparent;
          text-align: left;
          cursor: pointer;
          border-radius: 8px;
          font-size: 14px;
        }

        button:hover {
          background: #eef3ff;
        }

        .logout {
          margin-top: auto;
          color: red;
        }

        .logout:hover {
          background: #ffecec;
        }
      `}</style>
    </aside>
  )
}