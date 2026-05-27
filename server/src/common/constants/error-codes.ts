export class ErrorCodes {
  static readonly SUCCESS = 0;
  static readonly VALIDATION_ERROR = 40000;
  static readonly PHONE_EXISTS = 40001;
  static readonly DUPLICATE_APPLICATION = 40010;
  static readonly RESUME_INCOMPLETE = 40020;
  static readonly FILE_TOO_LARGE = 40030;
  static readonly INVALID_FILE_TYPE = 40031;
  static readonly INVALID_CREDENTIALS = 40100;
  static readonly UNAUTHORIZED = 40101;
  static readonly ACCOUNT_DISABLED = 40301;
  static readonly COMPANY_DISABLED = 40302;
  static readonly NOT_YOUR_COMPANY = 40303;
  static readonly FORBIDDEN = 40300;
  static readonly NOT_FOUND = 40400;
  static readonly INTERNAL_ERROR = 50000;
}
