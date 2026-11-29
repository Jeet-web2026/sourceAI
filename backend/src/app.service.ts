import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealthDetails(): Object {
    return {
      status: true,
      data: {
        health: 'OK',
      },
    };
  }
}
