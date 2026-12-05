export class SendingEmailToUserEvent {
  static readonly eventName = 'sending.email';

  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly name: string,
    public readonly verificationToken: string,
  ) {}
}
