import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { PrismaService } from "./prisma/prisma.service.js";
import { populateDestinations } from "./utils/populate-destinations.js";
import { populateStudents } from "./utils/populate-students.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const prisma = app.get(PrismaService);
  await populateDestinations(prisma);
  await populateStudents(prisma);
  await app.listen(process.env.PORT ?? 3000);
  console.log("App started at localhost:3000");
}

await bootstrap();
