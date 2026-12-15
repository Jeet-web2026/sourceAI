export class ValidationError extends Error {
    fields: Record<string, string[]>;

    constructor(message: string, fields: Record<string, string | string[]>) {
        super(message);
        this.name = "ValidationError";
        this.fields = Object.fromEntries(
            Object.entries(fields).map(([key, value]) => [
                key,
                Array.isArray(value) ? value : [value],
            ]),
        );
        Object.setPrototypeOf(this, ValidationError.prototype);
    }
}