import { INestApplication, ValidationPipe, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config/dist/config.service";
import { Env } from "./config/env";
import helmet from "helmet";
import cookieParser from "cookie-parser";

export function configureApp(app: INestApplication) {
    const config = app.get<ConfigService<Env, true>>(ConfigService);

    app.use(helmet());
    app.use(cookieParser());
    app.enableCors({
        origin: config.get("CORS_ORIGINS", { infer: true }),
        credentials: true,
    });
    // Behind nginx/a load balancer: trust the first proxy so req.ip and rate limiting see real clients.
    app.getHttpAdapter().getInstance().set("trust proxy", 1);

    app.setGlobalPrefix("api");
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });
    app.useGlobalPipes(
        new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: false },
        }),
    );
    app.enableShutdownHooks();
    return config;
}