export class UserRegisteredEvent {
    static readonly NAME = 'user.firsttimeregistered';

    constructor(public readonly userId: string) { }
}