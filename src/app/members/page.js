'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function MembersPage() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', instrument: '', phone: '' })
  const supabase = createClient()

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      console.log('Members page - user:', user?.email)
      setIsAdmin(!!user)  // 로그인한 사람은 무조건 관리자

      const { data } = await supabase.from('members').select('*').order('name')
      setMembers(data || [])
      setLoading(false)
    }
    init()
  }, [])

  async function saveMember() {
    if (!form.name) return alert('이름을 입력하세요')
    if (editing) {
      await supabase.from('members').update(form).eq('id', editing)
    } else {
      await supabase.from('members').insert(form)
    }
    const { data } = await supabase.from('members').select('*').order('name')
    setMembers(data || [])
    setEditing(null)
    setForm({ name: '', instrument: '', phone: '' })
  }

  async function deleteMember(id) {
    if (!confirm('삭제할까요?')) return
    await supabase.from('members').delete().eq('id', id)
    setMembers(members.filter(m => m.id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 text-gray-900">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-6">
          <Link href="/" className="text-blue-600 text-sm">← 뒤로</Link>
          <h1 className="text-xl font-bold ml-4">멤버</h1>
        </div>

        {isAdmin && (
          <div className="bg-white p-4 rounded-xl shadow mb-4 space-y-2">
            <input placeholder="이름" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-gray-900" />
            <input placeholder="악기" value={form.instrument} onChange={e => setForm({...form, instrument: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-gray-900" />
            <input placeholder="전화번호" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-gray-900" />
            <button onClick={saveMember} className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm">
              {editing ? '수정 완료' : '멤버 추가'}
            </button>
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-500">불러오는 중...</p>
        ) : members.length === 0 ? (
          <p className="text-center text-gray-500">멤버가 없어요</p>
        ) : (
          <div className="space-y-3">
            {members.map((member) => (
              <div key={member.id} className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-medium text-gray-700">
                    {member.name?.[0]}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{member.name}</div>
                    <div className="text-sm text-gray-600">{member.instrument}</div>
                    {member.phone && <div className="text-xs text-gray-500">{member.phone}</div>}
                  </div>
                </div>
                {isAdmin && (
                  <div className="flex gap-2 text-xs">
                    <button onClick={() => { setEditing(member.id); setForm({ name: member.name, instrument: member.instrument || '', phone: member.phone || '' }) }} className="text-blue-600">수정</button>
                    <button onClick={() => deleteMember(member.id)} className="text-red-500">삭제</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
