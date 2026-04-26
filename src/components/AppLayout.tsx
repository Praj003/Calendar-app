'use client'

import Sidebar from './Sidebar'

export default function AppLayout({
  user,
  children
}: {
  user: any
  children: React.ReactNode
}) {
  return (
    <div className="app">
      <Sidebar user={user} />

      <main className="main">
        {children}
      </main>

      <style jsx>{`
        .app {
          display: flex;
          height: 100vh;
          overflow: hidden;
          font-family: Arial;
        }

        .main {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
      `}</style>
    </div>
  )
}