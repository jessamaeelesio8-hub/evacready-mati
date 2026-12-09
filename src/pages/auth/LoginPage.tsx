import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { loginSchema, type LoginInput } from '../../validation/schemas'
import { Input } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'

export default function LoginPage() {
  const [showPw, setShowPw] = useState(false)
  const [serverError, setServerError] = useState('')
  const { signIn, profile } = useAuth()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginInput) => {
    setServerError('')
    const { error } = await signIn(data.email, data.password)
    if (error) {
      setServerError(error.message || 'Invalid email or password')
      return
    }
    // Profile will be loaded by auth context; navigate based on role
    setTimeout(() => {
      const role = profile?.role
      navigate(role === 'admin' ? '/admin' : '/dashboard', { replace: true })
    }, 100)
  }

  return (
    <div className="min-h-screen bg-[#F5F8FA] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#DC2626] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-bold text-[#123047] text-lg leading-tight">EvacReady Mati</p>
              <p className="text-[#64748B] text-xs">Mati City, Davao Oriental</p>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-[#172B3A]">Sign In</h1>
          <p className="text-[#64748B] text-sm mt-1">Access your account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {serverError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input label="Email Address" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
            <div className="relative">
              <Input label="Password" type={showPw ? 'text' : 'password'} placeholder="••••••••" error={errors.password?.message} {...register('password')} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-8 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-[#123047] hover:underline">Forgot password?</Link>
            </div>
            <Button type="submit" loading={isSubmitting} className="w-full mt-2">Sign In</Button>
          </form>
          <p className="text-center text-sm text-[#64748B] mt-4">
            Don't have an account? <Link to="/register" className="text-[#123047] font-medium hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
