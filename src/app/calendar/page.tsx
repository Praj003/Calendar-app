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

export default function CalendarPage() {
  const [user, setUser] = useState<any>(null)
  const [events, setEvents] = useState<Event[]>([])

  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const [currentDate, setCurrentDate] = useState(new Date())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  // =========================
  // INIT
  // =========================
  useEffect(() => {
    init()
  }, [])

  const init = async () => {
    const { data } = await supabase.auth.getUser()
    if (!data.user) return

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
  // MONTH NAV
  // =========================
  const goPrevMonth = () => {
    setCurrentDate(prev => {
      const d = new Date(prev)
      d.setMonth(d.getMonth() - 1)
      return d
    })
  }

  const goNextMonth = () => {
    setCurrentDate(prev => {
      const d = new Date(prev)
      d.setMonth(d.getMonth() + 1)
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
  // CALENDAR LOGIC
  // =========================
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayIndex = new Date(year, month, 1).getDay()

  const days: (number | null)[] = []
  for (let i = 0; i < firstDayIndex; i++) days.push(null)
  for (let i = 1; i <= daysInMonth; i++) days.push(i)

  const formatDate = (day: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

  if (!user) return null

  return (
    <AppLayout user={user}>

      {/* HEADER */}
      <div className="header">
        <button onClick={goPrevMonth}>‹</button>

        <h2>
          {currentDate.toLocaleString('default', { month: 'long' })} {year}
        </h2>

        <button onClick={goNextMonth}>›</button>
      </div>

      {/* SCROLL WRAPPER */}
      <div className="gridWrapper">

        {/* GRID */}
        <div className="grid">

          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
            <div key={d} className="dayName">{d}</div>
          ))}

          {days.map((day, i) => {
            const dateStr = day ? formatDate(day) : null

            return (
              <div
                key={i}
                className="cell"
                onClick={() => {
                  if (dateStr) {
                    setSelectedDate(dateStr)
                    setSelectedEvent(null)
                  }
                }}
              >
                {day && (
                  <>
                    <div className="dateNum">{day}</div>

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
                  </>
                )}
              </div>
            )
          })}

        </div>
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
      {/* STYLES (FIXED + SCROLL SAFE + MODAL FIX) */}
      {/* ========================= */}
      <style jsx>{`
        .header {
          height: 60px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #e5e5e5;
          flex-shrink: 0;
        }

        /* SCROLL FIX */
        .gridWrapper {
          flex: 1;
          overflow-y: auto;
          padding: 10px;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
        }

        .dayName {
          text-align: center;
          font-weight: 600;
          padding: 8px;
          color: #666;
          position: sticky;
          top: 0;
          background: white;
          z-index: 2;
        }

        .cell {
          border: 1px solid #eee;
          height: 110px;
          padding: 6px;
          cursor: pointer;
        }

        .cell:hover {
          background: #f7f9ff;
        }

        .dateNum {
          font-size: 12px;
          font-weight: 500;
        }

        .event {
          background: #dbe7ff;
          padding: 3px 6px;
          border-radius: 6px;
          font-size: 11px;
          margin-top: 4px;
        }

        /* MODAL FIX (IMPORTANT PART) */
        .overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
        }

        .modal {
          width: min(360px, 92vw);
          background: white;
          padding: 18px;
          border-radius: 14px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .sub {
          font-size: 12px;
          color: gray;
          margin: 0;
        }

        input, textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 10px;
          border-radius: 8px;
          border: 1px solid #ddd;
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