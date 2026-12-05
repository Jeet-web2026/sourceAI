import { Logger, OnApplicationShutdown, Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const REDIS_CLIENT = 'REDIS_CLIENT';

const logger = new Logger('RedisClientProvider');
let activeRedisClient: Redis | null = null;

export const RedisClientProvider: Provider<Redis> = {
  provide: REDIS_CLIENT,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): Redis => {
    const redisUrl = configService.get<string>('REDIS_URL');

    if (!redisUrl) {
      throw new Error('REDIS_URL is not configured');
    }

    const client = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
    });

    client.on('connect', () => {
      logger.log('Connected to Redis');
    });

    client.on('error', (err: Error) => {
      logger.error(`Redis client error: ${err.message}`, err.stack);
    });

    activeRedisClient = client;
    return client;
  },
};

export class RedisClientShutdownHook implements OnApplicationShutdown {
  async onApplicationShutdown(): Promise<void> {
    if (activeRedisClient) {
      await activeRedisClient.quit();
      activeRedisClient = null;
      logger.log('Redis connection closed');
    }
  }
}
