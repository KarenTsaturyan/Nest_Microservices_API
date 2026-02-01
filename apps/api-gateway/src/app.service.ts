import { SERVICES_PORTS } from '@app/common';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return `API_GATEWAY is running on port ${SERVICES_PORTS.API_GATEWAY}`;
  }
}
