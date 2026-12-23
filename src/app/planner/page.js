'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function PlannerPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ date: '', type: '연습', title: '', note: '' })
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const supabase = createClient()

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      setIsAdmin(!!user)
      await loadEvents()
    }
    init()
  }, [])

  async function loadEvents() {
    const { data } = await supabase.from('events').select('*').order('date')
    setEvents(data || [])
    setLoading(false)
  }

  async function saveEvent() {
    if (!form.date || !form.title) return alert('날짜와 제목을 입력하세요')
    if (editing) {
      await supabase.from('events').update(form).eq('id', editing)
    } else {
      await supabase.from('events').insert(form)
    }
    await loadEvents()
    setEditing(null)
    setForm({ date: '', type: '연습', title: '', note: '' })
    setSelectedDate(null)
  }

  async function deleteEvent(id) {
    if (!confirm('삭제할까요?')) return
    await supabase.from('events').delete().eq('id', id)
    await loadEvents()
  }

  function selectDate(dateStr) {
    setSelectedDate(dateStr)
    const existing = events.find(e => e.date === dateStr)
    if (existing) {
      setEditing(existing.id)
      setForm({ date: existing.date, type: existing.type, title: existing.title, note: existing.note || '' })
    } else {
      setEditing(null)
      setForm({ date: dateStr, type: '연습', title: '', note: '' })
    }
  }

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const monthNames = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월']

  let calendar = []
  for (let i = 0; i < firstDay; i++) calendar.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
    calendar.push({ day: d, date: dateStr, hasEvent: events.some(e => e.date === dateStr) })
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 text-gray-900">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-4">
          <Link href="/" className="text-blue-600 text-sm">← 뒤로</Link>
          <h1 className="text-xl font-bold ml-4">플래너</h1>
        </div>

        {/* 달력 */}
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <div className="flex justify-between items-center mb-3">
            <button onClick={() => setCurrentMonth(new Date(year, month - 1))} className="px-2">◀</button>
            <div className="font-semibold">{year}년 {monthNames[month]}</div>
            <button onClick={() => setCurrentMonth(new Date(year, month + 1))} className="px-2">▶</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 mb-1">
            {['일','월','화','수','목','금','토'].map(d => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendar.map((cell, i) => cell ? (
              <div
                key={i}
                onClick={() => selectDate(cell.date)}
                className={`aspect-square flex items-center justify-center rounded-lg text-sm cursor-pointer
                  ${cell.hasEvent ? 'bg-blue-100 text-blue-700 font-medium' : 'hover:bg-gray-100'}
                  ${selectedDate === cell.date ? 'ring-2 ring-blue-500' : ''}`}
              >
                {cell.day}
              </div>
            ) : <div key={i} />)}
          </div>
        </div>

        {/* 선택한 날짜 편집 */}
        {selectedDate && isAdmin && (
          <div className="bg-white p-4 rounded-xl shadow mb-4 space-y-2">
            <div className="font-medium text-sm mb-2">{selectedDate}</div>
            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm">
              <option>예배</option>
              <option>연습</option>
              <option>기타</option>
            </select>
            <input placeholder="제목" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <input placeholder="메모" value={form.note} onChange={e => setForm({...form, note: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="flex gap-2">
              <button onClick={saveEvent} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm">
                {editing ? '수정' : '추가'}
              </button>
              {editing && (
                <button onClick={() => deleteEvent(editing)} className="px-4 py-2 text-red-500 text-sm">삭제</button>
              )}
            </div>
          </div>
        )}

        {/* 일정 목록 */}
        <div className="text-sm font-medium mb-2">일정 목록</div>
        {loading ? (
          <p className="text-center text-gray-500">불러오는 중...</p>
        ) : events.length === 0 ? (
          <p className="text-center text-gray-500">일정이 없어요</p>
        ) : (
          <div className="space-y-2">
            {events.map((event) => (
              <div key={event.id} className="bg-white p-3 rounded-xl shadow text-sm">
                <div className="font-medium">{event.date} · {event.type}</div>
                <div className="text-gray-700">{event.title}</div>
                {event.note && <div className="text-xs text-gray-500">{event.note}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
