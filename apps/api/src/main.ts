import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { configureApp } from "./app.setup";
import dns from "node:dns";
import net from "node:net";

// IPv6 doesn't connect on this network, and Node's default per-address timeout is short.
dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);


async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = configureApp(app);

  if (config.get("SWAGGER_ENABLED", { infer: true })) {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle("linguisticPro API").setVersion("1").addBearerAuth().build(),
    );
    SwaggerModule.setup("api/docs", app, document);
  }

  const port = config.get("PORT", { infer: true });
  await app.listen(port);
  new Logger("Bootstrap").log(`API listening on :${port} (docs: /api/docs)`);
}

void bootstrap();