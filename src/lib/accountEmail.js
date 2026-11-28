import { recordText } from './recordLanguage'

const en = {
  email: 'Email address', verifyTitle: 'Verify your email', forgotTitle: 'Forgot password?', resetTitle: 'Reset your password',
  emailHint: 'Use an email you can access. You will still sign in with your username.',
  sent: 'Check your inbox for a verification link.', sendFailed: 'The email could not be sent. Try resending in a minute.',
  pending: 'You can request another verification email using your username.', resend: 'Resend verification email',
  resendQueued: 'If this account is waiting for verification, we’ll send a link. Check your inbox and spam folder.',
  forgotHint: 'Enter the verified email linked to your Leonis account.', sendReset: 'Send reset link',
  resetQueued: 'If this address is linked to a verified account, we’ll send a reset link. Check your inbox and spam folder.',
  disabled: 'Account email is currently unavailable.', verifyHint: 'Enter your Leonis password to confirm this email address.',
  signupUnavailable: 'Signups are temporarily unavailable. Please try again later.',
  approvalPending: 'Confirmation saved. Open the link in the other inbox to finish changing your email.',
  confirmEmail: 'Verify email', verified: 'Your email is verified.', resetDone: 'Your password was changed. Sign in with your new password.',
  backToLogin: 'Back to login', savePassword: 'Save new password', invalidLink: 'This link is invalid, expired, or already used. Request a new link.',
  invalidEmail: 'Enter a valid email address.', emailUnavailable: 'That email address cannot be used for this account.',
  unverified: 'Verify your email before signing in.', settingsTitle: 'Account email', settingsHint: 'Verify an email so you can reset your password if you forget it.',
  addEmail: 'Send verification link', linked: 'Verified email', pendingAddress: 'Waiting for verification',
}

const ur = {
  email: 'ای میل ایڈریس', verifyTitle: 'اپنی ای میل کی تصدیق کریں', forgotTitle: 'پاس ورڈ بھول گئے؟', resetTitle: 'پاس ورڈ دوبارہ سیٹ کریں',
  emailHint: 'وہ ای میل درج کریں جس تک آپ کی رسائی ہے۔ لاگ ان کے لیے صارف نام ہی استعمال ہوگا۔',
  sent: 'تصدیقی لنک کے لیے اپنا ان باکس دیکھیں۔', sendFailed: 'ای میل نہیں بھیجی جا سکی۔ ایک منٹ بعد دوبارہ کوشش کریں۔',
  pending: 'صارف نام استعمال کر کے تصدیقی ای میل دوبارہ منگوائیں۔', resend: 'تصدیقی ای میل دوبارہ بھیجیں',
  resendQueued: 'اگر اکاؤنٹ کی تصدیق باقی ہے تو ہم لنک بھیجیں گے۔ ان باکس اور اسپام فولڈر دیکھیں۔',
  forgotHint: 'اپنے لیونس اکاؤنٹ سے منسلک تصدیق شدہ ای میل درج کریں۔', sendReset: 'پاس ورڈ کا لنک بھیجیں',
  resetQueued: 'اگر یہ ای میل تصدیق شدہ اکاؤنٹ سے منسلک ہے تو ہم لنک بھیجیں گے۔ ان باکس اور اسپام فولڈر دیکھیں۔',
  disabled: 'اکاؤنٹ ای میل فی الحال دستیاب نہیں ہے۔', verifyHint: 'ای میل کی تصدیق کے لیے اپنا لیونس پاس ورڈ درج کریں۔',
  signupUnavailable: 'اس وقت نیا اکاؤنٹ نہیں بنایا جا سکتا۔ کچھ دیر بعد دوبارہ کوشش کریں۔',
  approvalPending: 'تصدیق محفوظ ہو گئی ہے۔ ای میل بدلنے کے لیے دوسرے ان باکس کا لنک کھولیں۔',
  confirmEmail: 'ای میل کی تصدیق کریں', verified: 'آپ کی ای میل کی تصدیق ہو گئی ہے۔', resetDone: 'پاس ورڈ بدل گیا ہے۔ نئے پاس ورڈ سے لاگ ان کریں۔',
  backToLogin: 'لاگ ان پر واپس جائیں', savePassword: 'نیا پاس ورڈ محفوظ کریں', invalidLink: 'لنک غلط، ختم شدہ یا پہلے استعمال ہو چکا ہے۔ نیا لنک منگوائیں۔',
  invalidEmail: 'درست ای میل ایڈریس درج کریں۔', emailUnavailable: 'یہ ای میل اس اکاؤنٹ کے لیے استعمال نہیں ہو سکتی۔',
  unverified: 'لاگ ان سے پہلے اپنی ای میل کی تصدیق کریں۔', settingsTitle: 'اکاؤنٹ ای میل', settingsHint: 'اپنی ای میل کی تصدیق کریں تاکہ ضرورت پڑنے پر پاس ورڈ دوبارہ سیٹ کر سکیں۔',
  addEmail: 'تصدیقی لنک بھیجیں', linked: 'تصدیق شدہ ای میل', pendingAddress: 'تصدیق کا انتظار ہے',
}

const errorKeys = {
  INVALID_EMAIL: 'invalidEmail', EMAIL_UNAVAILABLE: 'emailUnavailable', EMAIL_NOT_VERIFIED: 'unverified', EMAIL_DISABLED: 'disabled',
  INVALID_ACCOUNT_LINK: 'invalidLink', INVALID_CREDENTIALS: 'invalidCredentials', INVALID_PASSWORD: 'passwordHint', AUTH_RATE_LIMIT: 'authRateLimit',
}

export const emailText = (language, key) => (language === 'ur' ? ur[key] : en[key]) ?? recordText(language, key)
export const emailError = (language, code) => emailText(language, errorKeys[code] ?? 'error')
