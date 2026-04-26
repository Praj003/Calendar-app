'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import AppLayout from '@/components/AppLayout'

type Event = {
  id: string
  title: string
  description: string
  event_date: string
  user_id: string
}

// =========================
// WEEK HELPERS
// =========================
function getStartOfWeek(date: Date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  return new Date(d.setDate(diff))
}

function getWeekDays(start: Date) {
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

export default function WeekPage() {
  const router = useRouter()

  const [user, setUser] = useState<any>(null)
  const [events, setEvents] = useState<Event[]>([])

  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const [weekStart, setWeekStart] = useState<Date>(getStartOfWeek(new Date()))

  // =========================
  // INIT
  // =========================
  useEffect(() => {
    init()
  }, [])

  const init = async () => {
    const { data } = await supabase.auth.getUser()

    if (!data.user) {
      router.push('/login')
      return
    }

    setUser(data.user)

    const { data: eventsData } = await supabase
      .from('events')
      .select('*')
      .eq('user_id', data.user.id)

    setEvents(eventsData || [])
  }

  const refreshEvents = async () => {
    if (!user) return

    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('user_id', user.id)

    setEvents(data || [])
  }

  // =========================
  // NAV
  // =========================
  const prevWeek = () => {
    setWeekStart(prev => {
      const d = new Date(prev)
      d.setDate(d.getDate() - 7)
      return d
    })
  }

  const nextWeek = () => {
    setWeekStart(prev => {
      const d = new Date(prev)
      d.setDate(d.getDate() + 7)
      return d
    })
  }

  // =========================
  // CRUD
  // =========================
  const createEvent = async () => {
    if (!user || !selectedDate) return

    await supabase.from('events').insert({
      title,
      description,
      event_date: selectedDate,
      user_id: user.id
    })

    setTitle('')
    setDescription('')
    setSelectedDate(null)

    refreshEvents()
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
    refreshEvents()
  }

  const deleteEvent = async () => {
    if (!selectedEvent) return

    await supabase
      .from('events')
      .delete()
      .eq('id', selectedEvent.id)

    setSelectedEvent(null)
    refreshEvents()
  }

  // =========================
  // DATA
  // =========================
  const weekDays = getWeekDays(weekStart)

  const formatDate = (date: Date) =>
    date.toISOString().split('T')[0]

  if (!user) return null

  return (
    <AppLayout user={user}>

      {/* HEADER */}
      <div className="header">
        <button onClick={prevWeek}>‹</button>
        <h2>Week View</h2>
        <button onClick={nextWeek}>›</button>
      </div>

      {/* GRID */}
      <div className="grid">

        {weekDays.map((day, i) => {
          const dateStr = formatDate(day)

          return (
            <div
              key={i}
              className="day"
              onClick={() => {
                setSelectedDate(dateStr)
                setSelectedEvent(null)
              }}
            >
              <div className="dayHeader">
                {day.toLocaleDateString('en-US', { weekday: 'short' })}
                <br />
                <b>{day.getDate()}</b>
              </div>

              {events
                .filter(e => e.event_date === dateStr)
                .map(e => (
                  <div
                    key={e.id}
                    className="event"
                    onClick={(ev) => {
                      ev.stopPropagation()
                      setSelectedEvent(e)
                    }}
                  >
                    {e.title}
                  </div>
                ))}
            </div>
          )
        })}

      </div>

      {/* ========================= */}
      {/* CREATE MODAL */}
      {/* ========================= */}
      {selectedDate && !selectedEvent && (
        <div className="overlay">
          <div className="modal">

            <h3>Create Event</h3>
            <p className="sub">{selectedDate}</p>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
            />

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
            />

            <div className="actions">
              <button className="save" onClick={createEvent}>Save</button>
              <button className="cancel" onClick={() => setSelectedDate(null)}>Cancel</button>
            </div>

          </div>
        </div>
      )}

      {/* ========================= */}
      {/* EDIT MODAL */}
      {/* ========================= */}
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
            />

            <textarea
              value={selectedEvent.description}
              onChange={(e) =>
                setSelectedEvent({
                  ...selectedEvent,
                  description: e.target.value
                })
              }
            />

            <div className="actions">
              <button className="save" onClick={updateEvent}>Save</button>
              <button className="danger" onClick={deleteEvent}>Delete</button>
              <button className="cancel" onClick={() => setSelectedEvent(null)}>
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================= */}
      {/* FIXED MODAL STYLES */}
      {/* ========================= */}
      <style jsx>{`
        .header {
          height: 60px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #e5e5e5;
        }

        .grid {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(7, 1fr);
        }

        .day {
          border-right: 1px solid #eee;
          padding: 10px;
          cursor: pointer;
        }

        .day:hover {
          background: #f7f9ff;
        }

        .dayHeader {
          text-align: center;
          font-size: 12px;
          margin-bottom: 10px;
        }

        .event {
          background: #dbe7ff;
          padding: 4px;
          border-radius: 6px;
          font-size: 11px;
          margin-bottom: 4px;
        }

        /* OVERLAY */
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

        /* MODAL FIX (NO OVERFLOW) */
        .modal {
          width: 100%;
          max-width: 380px;

          background: white;
          border-radius: 14px;
          padding: 18px;

          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          gap: 10px;

          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        }

        .sub {
          font-size: 12px;
          color: gray;
          margin: 0;
        }

        input, textarea {
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;

          padding: 10px;
          border-radius: 8px;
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
        }

        button {
          padding: 8px 12px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
        }

        .save { background: #2563eb; color: white; }
        .cancel { background: #eee; }
        .danger { background: #ff4d4d; color: white; }
      `}</style>

    </AppLayout>
  )
}