import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealthDetails(): object {
    return { health: 'OK' };
  }
}
