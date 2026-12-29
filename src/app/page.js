'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const ADMIN_EMAILS = ['cyyoung0331@gmail.com', 'dongwon1011@gmail.com']

export default function Home() {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setIsAdmin(ADMIN_EMAILS.includes(user?.email))
    }
    getUser()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-6">찬양팀</h1>
        
        <div className="space-y-3">
          <Link href="/conty" className="block bg-white p-4 rounded-xl shadow text-center font-medium">📋 콘티</Link>
          <Link href="/planner" className="block bg-white p-4 rounded-xl shadow text-center font-medium">📅 플래너</Link>
          <Link href="/songs" className="block bg-white p-4 rounded-xl shadow text-center font-medium">🎵 곡 리스트</Link>
          <Link href="/members" className="block bg-white p-4 rounded-xl shadow text-center font-medium">👥 멤버</Link>
        </div>

        <div className="mt-8 text-center text-sm">
          {user ? (
            <div>
              <p className="text-gray-600">로그인: {user.email}</p>
              {isAdmin ? (
                <p className="text-green-600 mt-1 font-medium">관리자로 로그인됨</p>
              ) : (
                <p className="text-gray-500 mt-1">일반 사용자</p>
              )}
            </div>
          ) : (
            <Link href="/login" className="text-blue-600">관리자 로그인</Link>
          )}
        </div>
      </div>
    </div>
  )
}
