const en = {
  title: 'Settings', intro: 'Manage your account, preferences and workspaces.', account: 'Account', preferences: 'Preferences', workspaces: 'Workspaces', theme: 'Appearance',
  light: 'Light', dark: 'Dark', language: 'Language', username: 'Username', password: 'Password',
  usernameHint: 'You’ll use this username the next time you sign in.',
  changeUsername: 'Change username', newUsername: 'New username', usernameSaved: 'Username updated.',
  changePassword: 'Change password', currentPassword: 'Current password', newPassword: 'New password',
  confirmPassword: 'Confirm new password', mismatch: 'The new passwords do not match.',
  passwordHint: 'Use at least 8 characters and no more than 72 bytes. Changing your password signs out your other sessions.',
  passwordSaved: 'Password updated.', unchanged: 'Choose a different password.',
  incorrectPassword: 'The current password is incorrect.', retry: 'Try again',
  newEmail: 'New email address', changeEmail: 'Change email address', addEmail: 'Add recovery email',
  replaceHint: 'Confirm the links sent to both addresses. Your current email stays active until you finish.',
  checkBoth: 'Check both inboxes for confirmation links.',
  sendAgain: 'Send new confirmation links', noEmail: 'No recovery email yet',
  notifications: 'Reminder notifications', allowNotifications: 'Allow notifications',
  notificationsOn: 'Enabled in this browser. You can turn them off in your browser settings.',
  notificationsUnavailable: 'This browser does not support reminder notifications.',
  storeSettings: 'Store shipping settings', storeHint: 'Manage delivery charges and checkout for your store.',
}

const ur = {
  title: 'ترتیبات', intro: 'اپنے اکاؤنٹ، ترجیحات اور ورک اسپیسز کا انتظام کریں۔', account: 'اکاؤنٹ', preferences: 'ترجیحات', workspaces: 'ورک اسپیسز', theme: 'ظاہری انداز',
  light: 'روشن', dark: 'گہرا', language: 'زبان', username: 'صارف نام', password: 'پاس ورڈ',
  usernameHint: 'اگلی بار لاگ ان کرنے کے لیے یہ صارف نام استعمال کریں۔',
  changeUsername: 'صارف نام تبدیل کریں', newUsername: 'نیا صارف نام', usernameSaved: 'صارف نام تبدیل ہو گیا۔',
  changePassword: 'پاس ورڈ تبدیل کریں', currentPassword: 'موجودہ پاس ورڈ', newPassword: 'نیا پاس ورڈ',
  confirmPassword: 'نئے پاس ورڈ کی تصدیق کریں', mismatch: 'دونوں نئے پاس ورڈ ایک جیسے نہیں ہیں۔',
  passwordHint: 'کم از کم 8 حروف استعمال کریں۔ حد 72 بائٹس ہے۔ پاس ورڈ بدلنے سے آپ دوسرے سیشنز سے لاگ آؤٹ ہو جائیں گے۔',
  passwordSaved: 'پاس ورڈ تبدیل ہو گیا۔', unchanged: 'کوئی دوسرا پاس ورڈ منتخب کریں۔',
  incorrectPassword: 'موجودہ پاس ورڈ غلط ہے۔', retry: 'دوبارہ کوشش کریں',
  newEmail: 'نیا ای میل ایڈریس', changeEmail: 'ای میل ایڈریس تبدیل کریں', addEmail: 'ریکوری ای میل شامل کریں',
  replaceHint: 'دونوں ای میلز پر بھیجے گئے لنکس کی تصدیق کریں۔ اس وقت تک موجودہ ای میل فعال رہے گی۔',
  checkBoth: 'تصدیقی لنکس کے لیے دونوں ان باکس دیکھیں۔',
  sendAgain: 'نئے تصدیقی لنکس بھیجیں', noEmail: 'ابھی کوئی ریکوری ای میل نہیں ہے',
  notifications: 'یاد دہانی کی اطلاعات', allowNotifications: 'اطلاعات کی اجازت دیں',
  notificationsOn: 'اس براؤزر میں فعال ہیں۔ انہیں براؤزر کی ترتیبات سے بند کیا جا سکتا ہے۔',
  notificationsUnavailable: 'اس براؤزر میں یاد دہانی کی اطلاعات دستیاب نہیں ہیں۔',
  storeSettings: 'اسٹور کی ترسیل کی ترتیبات', storeHint: 'اسٹور کی ترسیل کے اخراجات اور چیک آؤٹ کا انتظام کریں۔',
}

export function settingsText(language, key) {
  return (language === 'ur' ? ur : en)[key] ?? en[key]
}
