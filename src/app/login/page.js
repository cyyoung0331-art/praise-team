'use client'

import { createClient } from '@/lib/supabase'

export default function LoginPage() {
  const supabase = createClient()

  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow text-center">
        <h1 className="text-2xl font-bold mb-6">찬양팀 관리자 로그인</h1>
        <button
          onClick={signInWithGoogle}
          className="w-full py-3 bg-white border border-gray-300 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-50"
        >
          <img src="https://www.google.com/favicon.ico" alt="" className="w-5 h-5" />
          구글로 로그인
        </button>
      </div>
    </div>
  )
}
