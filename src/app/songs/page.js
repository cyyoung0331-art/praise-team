'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function SongsPage() {
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ title: '', key: '', youtube: '', sheet: '', audio: '' })
  const supabase = createClient()

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      setIsAdmin(!!user)
      const { data } = await supabase.from('songs').select('*').order('title')
      setSongs(data || [])
      setLoading(false)
    }
    init()
  }, [])

  async function saveSong() {
    if (!form.title) return alert('곡 제목을 입력하세요')
    if (editing) {
      await supabase.from('songs').update(form).eq('id', editing)
    } else {
      await supabase.from('songs').insert(form)
    }
    const { data } = await supabase.from('songs').select('*').order('title')
    setSongs(data || [])
    setEditing(null)
    setForm({ title: '', key: '', youtube: '', sheet: '', audio: '' })
  }

  async function deleteSong(id) {
    if (!confirm('삭제할까요?')) return
    await supabase.from('songs').delete().eq('id', id)
    setSongs(songs.filter(s => s.id !== id))
  }

  const filtered = songs.filter(song => 
    song.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50 p-4 text-gray-900">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-4">
          <Link href="/" className="text-blue-600 text-sm">← 뒤로</Link>
          <h1 className="text-xl font-bold ml-4">곡 리스트</h1>
        </div>

        <input
          type="text"
          placeholder="곡 검색"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 mb-4 text-gray-900"
        />

        {isAdmin && (
          <div className="bg-white p-4 rounded-xl shadow mb-4 space-y-2">
            <input placeholder="곡 제목" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-gray-900" />
            <input placeholder="키" value={form.key} onChange={e => setForm({...form, key: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-gray-900" />
            <input placeholder="유튜브 링크" value={form.youtube} onChange={e => setForm({...form, youtube: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-gray-900" />
            <input placeholder="악보 링크" value={form.sheet} onChange={e => setForm({...form, sheet: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-gray-900" />
            <input placeholder="음원 링크" value={form.audio} onChange={e => setForm({...form, audio: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-gray-900" />
            <button onClick={saveSong} className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm">
              {editing ? '수정 완료' : '곡 추가'}
            </button>
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-500">불러오는 중...</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-500">곡이 없어요</p>
        ) : (
          <div className="space-y-3">
            {filtered.map((song) => (
              <div key={song.id} className="bg-white p-4 rounded-xl shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{song.title}</div>
                    <div className="text-sm text-gray-600">{song.key || '-'}</div>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-2 text-xs">
                      <button onClick={() => { setEditing(song.id); setForm(song) }} className="text-blue-600">수정</button>
                      <button onClick={() => deleteSong(song.id)} className="text-red-500">삭제</button>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 text-xs mt-2">
                  {song.youtube && <a href={song.youtube} target="_blank" className="bg-red-50 text-red-600 px-2 py-1 rounded-full">▶ 유튜브</a>}
                  {song.sheet && <a href={song.sheet} target="_blank" className="bg-blue-50 text-blue-600 px-2 py-1 rounded-full">📄 악보</a>}
                  {song.audio && <a href={song.audio} target="_blank" className="bg-green-50 text-green-600 px-2 py-1 rounded-full">🎵 음원</a>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
