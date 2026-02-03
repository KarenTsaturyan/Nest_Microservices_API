import { NestFactory } from '@nestjs/core';
import { AuthServiceModule } from './auth-service.module';
import { ValidationPipe } from '@nestjs/common';
import { SERVICES_PORTS } from '@app/common';

async function bootstrap() {
  const app = await NestFactory.create(AuthServiceModule);

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      // 1. "The Filter": Automatically removes any properties from the incoming JSON
      // that are NOT defined in your DTO class.
      whitelist: true,

      // 2. "The Transformer": Automatically converts the plain JSON
      // from the network into an instance of your DTO class.
      transform: true,

      // 3. "The Enforcer": Instead of just silently stripping away unknown properties,
      // this will throw a '400 Bad Request' error if any extra fields are sent.
      forbidNonWhitelisted: true,
    }),
  );

  await app.listen(SERVICES_PORTS.AUTH_SERVICE);
  console.log(`AUTH_SERVICE PORT: ${SERVICES_PORTS.AUTH_SERVICE}`);
}
bootstrap();
