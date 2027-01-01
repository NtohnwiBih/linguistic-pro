import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { RolesController } from "./roles.controller";

@Module({ controllers: [AdminController, RolesController], providers: [AdminService] })
export class AdminModule {}