'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const PARTS = ['인도자', '보컬', '기타', '드럼', '베이스', '키보드', '세컨 건반', 'ETC']
const ADMIN_EMAILS = ['cyyoung0331@gmail.com', 'dongwon1011@gmail.com']

export default function ContyPage() {
  const [conties, setConties] = useState([])
  const [songList, setSongList] = useState([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [selected, setSelected] = useState(null)
  const [parts, setParts] = useState({})
  const [songs, setSongs] = useState([])
  const [showSongPicker, setShowSongPicker] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      setIsAdmin(ADMIN_EMAILS.includes(user?.email))
      const { data } = await supabase.from('conties').select('*').order('week_key', { ascending: false })
      setConties(data || [])
      const { data: songsData } = await supabase.from('songs').select('*').order('title')
      setSongList(songsData || [])
      setLoading(false)
    }
    init()
  }, [])

  async function createConty() {
    const weekKey = prompt('주차 키를 입력하세요 (예: 2026-W52)')
    if (!weekKey) return
    const { data } = await supabase.from('conties').insert({ 
      week_key: weekKey, 
      data: { parts: {}, songs: [] } 
    }).select().single()
    if (data) {
      setConties([data, ...conties])
      openConty(data)
    }
  }

  async function deleteConty(id) {
    if (!confirm('이 콘티를 삭제할까요?')) return
    await supabase.from('conties').delete().eq('id', id)
    setConties(conties.filter(c => c.id !== id))
  }

  function openConty(conty) {
    setSelected(conty)
    const d = conty.data || {}
    setParts(d.parts || {})
    setSongs(d.songs || [])
  }

  async function saveConty() {
    if (!selected) return
    const newData = { parts, songs }
    await supabase.from('conties').update({ data: newData }).eq('id', selected.id)
    setConties(conties.map(c => c.id === selected.id ? { ...c, data: newData } : c))
    alert('저장됐어요')
  }

  function addSongFromList(song) {
    setSongs([...songs, { 
      title: song.title, 
      key: song.key || '', 
      youtube: song.youtube || '', 
      sheet: song.sheet || '', 
      audio: song.audio || '' 
    }])
    setShowSongPicker(false)
  }

  function addNewSong() {
    setSongs([...songs, { title: '', key: '', youtube: '', sheet: '', audio: '' }])
    setShowSongPicker(false)
  }

  function updateSong(i, field, value) {
    const newSongs = [...songs]
    newSongs[i][field] = value
    setSongs(newSongs)
  }

  function removeSong(i) {
    setSongs(songs.filter((_, idx) => idx !== i))
  }

  function updatePart(part, value) {
    setParts({ ...parts, [part]: value })
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 text-gray-900">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-6">
          <Link href="/" className="text-blue-600 text-sm">← 뒤로</Link>
          <h1 className="text-xl font-bold ml-4">콘티</h1>
        </div>

        {!selected ? (
          <>
            {isAdmin && (
              <button onClick={createConty} className="w-full py-3 bg-blue-600 text-white rounded-xl mb-4 text-sm">
                + 새 콘티 만들기
              </button>
            )}
            {loading ? (
              <p className="text-center text-gray-500">불러오는 중...</p>
            ) : conties.length === 0 ? (
              <p className="text-center text-gray-500">콘티가 없어요</p>
            ) : (
              <div className="space-y-3">
                {conties.map((conty) => (
                  <div key={conty.id} className="bg-white p-4 rounded-xl shadow flex justify-between items-center">
                    <div onClick={() => openConty(conty)} className="flex-1 cursor-pointer">
                      <div className="font-medium">{conty.week_key}</div>
                      <div className="text-sm text-gray-600">{conty.data?.songs?.length || 0}곡</div>
                    </div>
                    {isAdmin && (
                      <button onClick={() => deleteConty(conty.id)} className="text-xs text-red-500 ml-2">삭제</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <button onClick={() => setSelected(null)} className="text-blue-600 text-sm mb-4">← 목록으로</button>
            <h2 className="font-bold mb-4">{selected.week_key}</h2>

            {/* 곡 목록 */}
            <div className="text-sm font-medium mb-2">곡 목록</div>
            {songs.map((song, i) => (
              <div key={i} className="bg-white p-4 rounded-xl shadow mb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{song.title || '(제목 없음)'}</div>
                    <div className="text-sm text-gray-600">{song.key || '-'}</div>
                  </div>
                  {isAdmin && (
                    <button onClick={() => removeSong(i)} className="text-xs text-red-500">삭제</button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 text-xs mt-3">
                  {song.youtube && <a href={song.youtube} target="_blank" className="bg-red-50 text-red-600 px-3 py-1 rounded-full">▶ 유튜브</a>}
                  {song.sheet && <a href={song.sheet} target="_blank" className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full">📄 악보</a>}
                  {song.audio && <a href={song.audio} target="_blank" className="bg-green-50 text-green-600 px-3 py-1 rounded-full">🎵 음원</a>}
                </div>
              </div>
            ))}

            {isAdmin && (
              <div className="mb-6">
                <button onClick={() => setShowSongPicker(!showSongPicker)} className="w-full py-2 border border-dashed border-gray-300 rounded-xl text-sm text-gray-600">
                  + 곡 추가
                </button>
                {showSongPicker && (
                  <div className="mt-2 bg-white p-3 rounded-xl shadow max-h-60 overflow-y-auto">
                    <button onClick={addNewSong} className="w-full text-left text-sm py-2 px-2 hover:bg-gray-50 rounded text-blue-600">
                      + 새로 입력하기
                    </button>
                    {songList.map(s => (
                      <button key={s.id} onClick={() => addSongFromList(s)} className="w-full text-left text-sm py-2 px-2 hover:bg-gray-50 rounded">
                        {s.title} <span className="text-gray-400 text-xs">{s.key}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 파트별 담당 */}
            <div className="bg-white p-4 rounded-xl shadow mb-4">
              <div className="text-sm font-medium mb-3">파트별 담당</div>
              {PARTS.map(part => (
                <div key={part} className="flex items-center gap-2 mb-2">
                  <span className="w-20 text-xs text-gray-600">{part}</span>
                  <input 
                    value={parts[part] || ''} 
                    onChange={e => updatePart(part, e.target.value)} 
                    className="flex-1 px-3 py-1.5 border rounded-lg text-sm"
                    disabled={!isAdmin}
                  />
                </div>
              ))}
            </div>

            {isAdmin && (
              <button onClick={saveConty} className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm">
                저장하기
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
