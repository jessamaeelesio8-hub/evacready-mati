import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Field, Input } from '../../components/ui/FormFields';
import { Button } from '../../components/ui/Button';
import { requestPasswordReset } from '../../services/auth/authService';

const schema = z.object({ email: z.string().email('Enter a valid email address') });

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setServerError(null);
    try {
      await requestPasswordReset(values.email);
      setSent(true);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Unable to send reset email.');
    }
  };

  return (
    <AuthLayout
      title="Forgot password"
      subtitle="Enter your email address and we will send a link to reset your password."
    >
      {sent ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-2.5 rounded-[10px] border border-success/30 bg-tint-green p-3.5 text-[13px] text-[#15803d]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Password reset instructions have been sent if an account matches that email.</span>
          </div>
          <Link to="/login">
            <Button variant="secondary" fullWidth>
              Return to Sign in
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          {serverError && (
            <div role="alert" className="flex items-start gap-2 rounded-[8px] border border-emergency/30 bg-tint-red p-3 text-[13px] text-emergency">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}
          <Field label="Email" htmlFor="fp-email" error={errors.email?.message} required>
            <Input id="fp-email" type="email" placeholder="you@example.com" hasError={Boolean(errors.email)} {...register('email')} />
          </Field>
          <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
            Send reset link
          </Button>
          <Link to="/login" className="text-center text-[13px] font-semibold text-navy hover:underline">
            Back to Sign in
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}
