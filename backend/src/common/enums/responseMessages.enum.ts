export enum SuccessMessage {
  DEFAULT = 'Request successful',
  HEALTH_OK = 'Health is ok',
  REGISTERED = 'Account created successfully',
  SIGNED_IN = 'Signed in successfully',
  SIGNED_OUT = 'Signed out successfully',
}

export enum ErrorMessage {
  DEFAULT = 'An error occurred',
  USER_ALREADY_EXISTS = 'User with this credentials already exists',
  INVALID_VERIFICATION_CODE_OR_EXPIRED = 'Verification code is invalid or has expired',
  FORBIDDEN = 'User with this credentials was deleted',
}

export enum NotfoundMessage {
  CREDENTIAL_MISMATCH = 'Given credentials do not match our records',
  USER_NOT_FOUND = 'User not found',
}

export enum GeneralErrorMessage {
  REQUIRED_FIELD_MISSING = 'Required field is missing',
  PLAN_NOT_AVAILABLE = 'This plan is not available.',
}
