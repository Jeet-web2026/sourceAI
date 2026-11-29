import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('health', () => {
    it('should return health details', () => {
      const response = appController.getHealthDetails();

      expect(response).toMatchObject({
        success: true,
        statusCode: 200,
        message: 'Health is ok',
        data: { health: 'OK' },
        errors: null,
      });
    });
  });
});
