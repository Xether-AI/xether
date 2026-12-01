export type ContactFormPayload = {
  name: string
  email: string
  company?: string
  message: string
}

export type DemoRequestPayload = {
  name: string
  email: string
  company?: string
  role?: string
  teamSize?: string
  notes?: string
}

export type EmailCapturePayload = {
  email: string
}

export type AuthLoginPayload = {
  email: string
  password: string
  rememberMe?: boolean
}

export type AuthRegisterPayload = {
  full_name?: string
  username?: string
  email: string
  password: string
  phone_number?: string
}

export type RegisterStartPayload = {
  email: string
  password: string
}

export type RegisterStartResponse = {
  verification_id: string
  email: string
  expires_in: number
  resend_after: number
}

export type RegisterResendPayload = {
  verification_id: string
}

export type RegisterResendResponse = {
  expires_in: number
  resend_after: number
}

export type RegisterVerifyPayload = {
  verification_id: string
  code: string
}

export type RegisterVerifyResponse = {
  completion_token: string
  email: string
  expires_in: number
}

export type RegisterCompletePayload = {
  completion_token: string
  full_name: string
  username: string
  organization_name?: string
  phone_number?: string
}

export type UsernameAvailabilityResponse = {
  username: string
  available: boolean
  reason?: string | null
}

export type ForgotPasswordPayload = {
  email: string
}

export type VerifyResetCodePayload = {
  email: string
  code: string
}

export type VerifyResetCodeResponse = {
  reset_token: string
  expires_in: number
}

export type ValidateResetTokenResponse = {
  valid: boolean
  email_masked?: string | null
  reason?: string | null
}

export type ResetPasswordPayload = {
  token: string
  new_password: string
}

export type MessageResponse = {
  message: string
}

export type LogoutPayload = Record<string, never>

export type ApiOk = { ok: true }
