import { BadRequestException, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import type { Auth } from "firebase-admin/auth";
import { FIREBASE_AUTH } from "../../../common/providers/firebase-auth.provider";
import { UpdateNotificationDto } from "../dtos/updatenotification.dto";

export type NotificationPreferences = {
    emailNotifications: boolean;
    productUpdates: boolean;
};

const DEFAULTS: NotificationPreferences = {
    emailNotifications: true,
    productUpdates: false,
};

@Injectable()
export class NotificationService {
    constructor(@Inject(FIREBASE_AUTH) private readonly firebaseAuth: Auth) { }
    private readonly store = new Map<string, NotificationPreferences>();

    async verify(idToken: string): Promise<string> {
        const decoded = await this.firebaseAuth.verifyIdToken(idToken).catch(() => {
            throw new UnauthorizedException("Invalid or expired Firebase token");
        });

        if (!decoded.phone_number) {
            throw new BadRequestException("Token has no verified phone number");
        }
        return decoded.phone_number;
    }


    async getPreferences(userId: string): Promise<NotificationPreferences> {
        return this.store.get(userId) ?? { ...DEFAULTS };
    }

    async updatePreferences(userId: string, dto: UpdateNotificationDto): Promise<NotificationPreferences> {
        const next = { ...(await this.getPreferences(userId)) };
        if (dto.emailNotifications !== undefined) next.emailNotifications = dto.emailNotifications;
        if (dto.productUpdates !== undefined) next.productUpdates = dto.productUpdates;
        this.store.set(userId, next);
        return next;
    }

}