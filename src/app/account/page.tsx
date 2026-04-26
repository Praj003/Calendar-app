'use client'

import { useEffect, useState } from 'react'
import AppLayout from '@/components/AppLayout'
import { supabase } from '@/lib/supabaseClient'

type Event = {
  id: string
  title: string
  description: string
  event_date: string
  user_id: string
}

export default function AccountPage() {
  const [user, setUser] = useState<any>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    const { data } = await supabase.auth.getUser()
    if (!data.user) return

    setUser(data.user)

    const { data: eventsData } = await supabase
      .from('events')
      .select('*')
      .eq('user_id', data.user.id)

    setEvents(eventsData || [])
  }

  const refresh = async () => {
    if (!user) return

    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('user_id', user.id)

    setEvents(data || [])
  }

  const updateEvent = async () => {
    if (!selectedEvent) return

    await supabase
      .from('events')
      .update({
        title: selectedEvent.title,
        description: selectedEvent.description
      })
      .eq('id', selectedEvent.id)

    setSelectedEvent(null)
    refresh()
  }

  const deleteEvent = async () => {
    if (!selectedEvent) return

    await supabase
      .from('events')
      .delete()
      .eq('id', selectedEvent.id)

    setSelectedEvent(null)
    refresh()
  }

  if (!user) return null

  return (
    <AppLayout user={user}>

      {/* BACKGROUND WRAPPER */}
      <div className="page">

        <div className="container">

          <h2 className="title">Your Events</h2>

          <div className="list">
            {events.map(e => (
              <div key={e.id} className="card">
                <div>
                  <b>{e.title}</b>
                  <p>{e.event_date}</p>
                </div>

                <button onClick={() => setSelectedEvent(e)}>
                  Edit
                </button>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* MODAL */}
      {selectedEvent && (
        <div className="overlay">

          <div className="modal">

            <h3>Edit Event</h3>

            <input
              value={selectedEvent.title}
              onChange={(e) =>
                setSelectedEvent({
                  ...selectedEvent,
                  title: e.target.value
                })
              }
              placeholder="Title"
            />

            <textarea
              value={selectedEvent.description}
              onChange={(e) =>
                setSelectedEvent({
                  ...selectedEvent,
                  description: e.target.value
                })
              }
              placeholder="Description"
            />

            <div className="actions">

              <button className="save" onClick={updateEvent}>
                Save
              </button>

              <button className="danger" onClick={deleteEvent}>
                Delete
              </button>

              <button className="cancel" onClick={() => setSelectedEvent(null)}>
                Close
              </button>

            </div>

          </div>

        </div>
      )}

      {/* STYLES */}
      <style jsx>{`
        .page {
          flex: 1;
          overflow: hidden;

          /* ✨ MODERN BACKGROUND */
          background: radial-gradient(circle at top, #eef2ff, #ffffff);
        }

        .container {
          padding: 24px;
          max-width: 900px;
          margin: 0 auto;
        }

        .title {
          font-size: 20px;
          font-weight: 600;
          margin-bottom: 18px;
        }

        .list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .card {
          display: flex;
          justify-content: space-between;
          align-items: center;

          padding: 14px;
          border-radius: 12px;

          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(10px);

          border: 1px solid rgba(0,0,0,0.06);
        }

        button {
          padding: 8px 12px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          background: #eee;
        }

        button:hover {
          background: #ddd;
        }

        /* MODAL FIXED */
        .overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.35);

          display: flex;
          justify-content: center;
          align-items: center;

          padding: 16px;
          box-sizing: border-box;
        }

        .modal {
          width: 100%;
          max-width: 380px;

          background: white;
          border-radius: 14px;

          padding: 18px;

          display: flex;
          flex-direction: column;
          gap: 10px;

          box-sizing: border-box;
        }

        input, textarea {
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;

          padding: 10px;
          border-radius: 10px;
          border: 1px solid #ddd;
          font-size: 14px;
        }

        textarea {
          height: 90px;
          resize: none;
        }

        .actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 10px;
        }

        .save {
          background: #2563eb;
          color: white;
        }

        .danger {
          background: #ff4d4d;
          color: white;
        }

        .cancel {
          background: #eee;
        }
      `}</style>

    </AppLayout>
  )
}