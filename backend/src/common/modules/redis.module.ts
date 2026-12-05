import { Global, Module } from '@nestjs/common';
import {
  REDIS_CLIENT,
  RedisClientProvider,
  RedisClientShutdownHook,
} from '../providers/redisClient.provider';

@Module({
  providers: [RedisClientProvider, RedisClientShutdownHook],
  exports: [REDIS_CLIENT],
})
@Global()
export class RedisModule {}
