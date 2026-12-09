import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Field, Input, Select } from '../../components/ui/FormFields';
import { Button } from '../../components/ui/Button';
import { signUpStandardUser } from '../../services/auth/authService';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';

const schema = z
  .object({
    full_name: z.string().min(2, 'Enter your full name').max(120),
    email: z.string().email('Enter a valid email address'),
    contact_number: z.string().max(20).optional(),
    barangay_id: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string(),
    terms: z.boolean().refine((v) => v, 'You must accept the terms and disclaimer'),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { success } = useToast();
  const barangays = useBarangays();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const data = await signUpStandardUser({
        full_name: values.full_name,
        email: values.email,
        password: values.password,
        contact_number: values.contact_number || undefined,
        barangay_id: values.barangay_id ? Number(values.barangay_id) : null,
      });
      if (data.session) {
        success('Account created', 'Welcome to EvacReady Mati.');
        navigate('/app', { replace: true });
        return;
      }
      setCreated(true);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Unable to create account.');
    }
  };

  if (created) {
    return (
      <AuthLayout title="Account created" subtitle="Your Standard User account is ready.">
        <div className="flex flex-col items-start gap-4">
          <div className="flex items-start gap-2.5 rounded-[10px] border border-success/30 bg-tint-green p-3.5 text-[13px] text-[#15803d]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Check your email if confirmation is enabled on your Supabase project, then sign in to access EvacReady
              Mati.
            </span>
          </div>
          <Link to="/login" className="w-full">
            <Button fullWidth size="lg">
              Continue to Sign in
            </Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Register as a Standard User to report incidents, track reports, and stay updated in Mati City."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5" noValidate>
        {serverError && (
          <div role="alert" className="flex items-start gap-2 rounded-[8px] border border-emergency/30 bg-tint-red p-3 text-[13px] text-emergency">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <Field label="Full name" htmlFor="reg-name" error={errors.full_name?.message} required>
          <Input id="reg-name" placeholder="Juan Dela Cruz" hasError={Boolean(errors.full_name)} {...register('full_name')} />
        </Field>

        <Field label="Email" htmlFor="reg-email" error={errors.email?.message} required>
          <Input id="reg-email" type="email" placeholder="you@example.com" hasError={Boolean(errors.email)} {...register('email')} />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Contact number" htmlFor="reg-phone" error={errors.contact_number?.message}>
            <Input id="reg-phone" type="tel" placeholder="09XX XXX XXXX" {...register('contact_number')} />
          </Field>

          <Field label="Barangay" htmlFor="reg-barangay">
            <Select id="reg-barangay" {...register('barangay_id')}>
              <option value="">Select barangay</option>
              {barangays.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Password" htmlFor="reg-password" error={errors.password?.message} required>
          <div className="relative">
            <Input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 8 characters"
              className="pr-10"
              hasError={Boolean(errors.password)}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <Field label="Confirm password" htmlFor="reg-confirm" error={errors.confirm_password?.message} required>
          <Input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            placeholder="Re-enter password"
            hasError={Boolean(errors.confirm_password)}
            {...register('confirm_password')}
          />
        </Field>

        <label className="flex cursor-pointer items-start gap-2 text-[12px] text-muted">
          <input type="checkbox" className="mt-0.5 h-4 w-4 rounded accent-navy" {...register('terms')} />
          <span>
            I understand that EvacReady Mati is an information platform and does not replace official emergency services.
          </span>
        </label>
        {errors.terms && <p className="text-[12px] text-emergency">{errors.terms.message}</p>}

        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Create Standard User account
        </Button>

        <p className="text-center text-[13px] text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-navy hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
