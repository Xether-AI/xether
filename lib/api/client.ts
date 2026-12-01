import { safeAppRedirect, safeRelativeRedirect } from '@/lib/security/redirect'

import { apiFetch } from '@/lib/api/fetcher'
import type {
  ApiOk,
  AuthLoginPayload,
  AuthRegisterPayload,
  ContactFormPayload,
  DemoRequestPayload,
  EmailCapturePayload,
  ForgotPasswordPayload,
  MessageResponse,
  RegisterCompletePayload,
  RegisterResendPayload,
  RegisterResendResponse,
  RegisterStartPayload,
  RegisterStartResponse,
  RegisterVerifyPayload,
  RegisterVerifyResponse,
  ResetPasswordPayload,
  UsernameAvailabilityResponse,
  ValidateResetTokenResponse,
  VerifyResetCodePayload,
  VerifyResetCodeResponse,
} from '@/lib/api/types'

export const api = {
  submitContactForm(payload: ContactFormPayload) {
    return apiFetch<ApiOk>('/api/forms/contact', { method: 'POST', body: payload })
  },
  submitDemoRequest(payload: DemoRequestPayload) {
    return apiFetch<ApiOk>('/api/forms/demo', { method: 'POST', body: payload })
  },
  submitEmailCapture(payload: EmailCapturePayload) {
    return apiFetch<ApiOk>('/api/forms/cta', { method: 'POST', body: payload })
  },
  login(payload: AuthLoginPayload) {
    return apiFetch<ApiOk>('/api/auth/login', { method: 'POST', body: payload })
  },
  register(payload: AuthRegisterPayload) {
    return apiFetch<ApiOk>('/api/auth/register', { method: 'POST', body: payload })
  },
  registerStart(payload: RegisterStartPayload) {
    return apiFetch<RegisterStartResponse>('/api/auth/register/start', { method: 'POST', body: payload })
  },
  registerResend(payload: RegisterResendPayload) {
    return apiFetch<RegisterResendResponse>('/api/auth/register/resend', { method: 'POST', body: payload })
  },
  registerVerify(payload: RegisterVerifyPayload) {
    return apiFetch<RegisterVerifyResponse>('/api/auth/register/verify', { method: 'POST', body: payload })
  },
  registerComplete(payload: RegisterCompletePayload) {
    return apiFetch<ApiOk>('/api/auth/register/complete', { method: 'POST', body: payload })
  },
  checkUsername(username: string) {
    return apiFetch<UsernameAvailabilityResponse>(
      `/api/auth/check-username?username=${encodeURIComponent(username)}`,
      { method: 'GET' },
    )
  },
  forgotPassword(payload: ForgotPasswordPayload) {
    return apiFetch<ApiOk>('/api/auth/forgot-password', { method: 'POST', body: payload })
  },
  verifyResetCode(payload: VerifyResetCodePayload) {
    return apiFetch<VerifyResetCodeResponse>('/api/auth/verify-reset-code', { method: 'POST', body: payload })
  },
  validateResetToken(token: string) {
    return apiFetch<ValidateResetTokenResponse>(
      `/api/auth/reset-password/validate?token=${encodeURIComponent(token)}`,
      { method: 'GET' },
    )
  },
  resetPassword(payload: ResetPasswordPayload) {
    return apiFetch<MessageResponse>('/api/auth/reset-password', { method: 'POST', body: payload })
  },
  logout() {
    return apiFetch<ApiOk>('/api/auth/logout', { method: 'POST' })
  },
}

export { safeAppRedirect, safeRelativeRedirect }
