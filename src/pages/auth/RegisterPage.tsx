import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { signUpSchema, type SignUpInput } from '../../validation/schemas'
import { Input } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'

export default function RegisterPage() {
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
  })

  const onSubmit = async (data: SignUpInput) => {
    setServerError('')
    const { error } = await signUp(data.email, data.password, data.full_name)
    if (error) {
      setServerError(error.message || 'Registration failed')
      return
    }
    setSuccess(true)
    setTimeout(() => navigate('/login'), 3000)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#F5F8FA] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✓</span>
          </div>
          <h2 className="text-xl font-bold text-[#172B3A] mb-2">Account Created!</h2>
          <p className="text-[#64748B] text-sm">Check your email to confirm your account. Redirecting to login...</p>
        </div>
      </div>
    )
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
          <h1 className="text-2xl font-bold text-[#172B3A]">Create Account</h1>
          <p className="text-[#64748B] text-sm mt-1">Register as a Mati City resident</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {serverError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input label="Full Name" placeholder="Juan dela Cruz" error={errors.full_name?.message} {...register('full_name')} />
            <Input label="Email Address" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
            <Input label="Password" type="password" placeholder="At least 6 characters" error={errors.password?.message} {...register('password')} />
            <Input label="Confirm Password" type="password" placeholder="Repeat password" error={errors.confirm_password?.message} {...register('confirm_password')} />
            <Button type="submit" loading={isSubmitting} className="w-full mt-2">Create Account</Button>
          </form>
          <p className="text-center text-sm text-[#64748B] mt-4">
            Already have an account? <Link to="/login" className="text-[#123047] font-medium hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
