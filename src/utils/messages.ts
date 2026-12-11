import { TranslationKey } from '../constants/translations';

// The services and validators return English messages. Rather than touching that logic, we map the
// known messages to translation keys at display time. Unknown messages are shown as-is.
const MESSAGE_KEYS: Record<string, TranslationKey> = {
  'Password must be at least 6 characters.': 'msgPasswordMin',
  'Name is required.': 'msgNameRequired',
  'Email is required.': 'msgEmailRequired',
  'Please enter a valid email.': 'msgEmailInvalid',
  'Please enter a valid email address.': 'msgEmailInvalid',
  'Passwords do not match.': 'msgPasswordMismatch',
  'Password is required.': 'msgPasswordRequired',
  'Title is required.': 'titleRequired',
  'Cost must be a positive number.': 'costInvalid',
  'Failed to sign out. Please try again.': 'msgSignOutFailed',
  'An account with this email already exists.': 'msgEmailInUse',
  'Incorrect email or password.': 'msgBadCredentials',
  'Too many attempts. Please try again later.': 'msgTooMany',
  'Network error. Check your connection.': 'msgNetwork',
  'Something went wrong. Please try again.': 'msgGeneric',
  'Failed to create reward. Please try again.': 'msgCreateRewardFailed',
  'Failed to update reward. Please try again.': 'msgUpdateRewardFailed',
  'Failed to redeem reward. Please try again.': 'msgRedeemFailed',
  'Failed to delete reward. Please try again.': 'msgDeleteRewardFailed',
  'Failed to save settings.': 'msgSaveSettingsFailed',
  'Failed to create task. Please try again.': 'msgCreateTaskFailed',
  'Failed to update task. Please try again.': 'msgUpdateTaskFailed',
  'Failed to update task.': 'msgUpdateTaskFailed',
  'Failed to delete task. Please try again.': 'msgDeleteTaskFailed',
};

export function localize(message: string | null | undefined, t: (key: TranslationKey) => string): string | undefined {
  if (!message) return undefined;
  const key = MESSAGE_KEYS[message];
  return key ? t(key) : message;
}
