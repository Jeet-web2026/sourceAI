import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { firebaseAuthProvider } from "../../common/providers/firebase-auth.provider";
import { NotificationService } from "./services/notification.service";
import { NotificationController } from "./controller/notification.controller";

@Module({
    imports: [ConfigModule],
    controllers: [NotificationController],
    providers: [firebaseAuthProvider, NotificationService],
    exports: [NotificationService],
})
export class NotificationModule { }