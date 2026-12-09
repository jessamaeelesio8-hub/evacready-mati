import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { authService } from '../../services/authService'
import { Input } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await authService.resetPassword(email)
    setLoading(false)
    if (error) { setError(error.message); return }
    setSent(true)
  }

  return (
    <div className="min-h-screen bg-[#F5F8FA] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#DC2626] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-[#123047] text-lg">EvacReady Mati</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#172B3A]">Reset Password</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {sent ? (
            <div className="text-center py-4">
              <p className="text-green-700 font-medium">Password reset email sent!</p>
              <p className="text-[#64748B] text-sm mt-2">Check your inbox and follow the instructions.</p>
              <Link to="/login" className="mt-4 inline-block text-[#123047] text-sm hover:underline">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
              <Input label="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
              <Button type="submit" loading={loading} className="w-full">Send Reset Link</Button>
              <Link to="/login" className="text-center text-sm text-[#64748B] hover:underline">Back to Login</Link>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
