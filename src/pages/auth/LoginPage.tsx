import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Field, Input } from '../../components/ui/FormFields';
import { Button } from '../../components/ui/Button';
import { signIn, signOut, fetchProfile } from '../../services/auth/authService';
import { useToast } from '../../contexts/ToastContext';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { success } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { remember: true } });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const data = await signIn(values.email, values.password);
      const userId = data.user?.id;
      const profile = userId ? await fetchProfile(userId) : null;
      if (profile?.is_blocked) {
        await signOut();
        setServerError(
          profile.blocked_reason
            ? `Your account has been blocked: ${profile.blocked_reason}`
            : 'Your account has been blocked by an administrator.',
        );
        return;
      }
      success('Signed in', `Welcome back${profile?.full_name ? `, ${profile.full_name}` : ''}.`);
      const from = (location.state as { from?: string } | null)?.from;
      if (profile?.role === 'admin') {
        navigate(from?.startsWith('/admin') ? from : '/admin', { replace: true });
      } else {
        navigate(from?.startsWith('/app') ? from : '/app', { replace: true });
      }
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Unable to sign in.');
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to find emergency resources and manage your account.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        {serverError && (
          <div role="alert" className="flex items-start gap-2 rounded-[8px] border border-emergency/30 bg-tint-red p-3 text-[13px] text-emergency">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <Field label="Email" htmlFor="login-email" error={errors.email?.message} required>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            hasError={Boolean(errors.email)}
            {...register('email')}
          />
        </Field>

        <Field label="Password" htmlFor="login-password" error={errors.password?.message} required>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-ink">
            <input type="checkbox" className="h-4 w-4 rounded accent-navy" {...register('remember')} />
            <span>Remember me</span>
          </label>
          <Link
            to="/forgot-password"
            className="rounded-[8px] border border-line px-3 py-1.5 text-[12px] font-semibold text-ink hover:bg-bg"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Sign in
        </Button>

        <div className="pt-1">
          <Link to="/register">
            <Button variant="secondary" fullWidth>
              Create a Standard User account
            </Button>
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
