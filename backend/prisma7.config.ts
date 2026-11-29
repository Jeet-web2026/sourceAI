import "dotenv/config";
import { defineConfig } from "prisma/config";
import { config } from 'dotenv';

config({
  path: process.env.NODE_ENV === 'production' ? '.env' : '.env.development',
});

export default defineConfig({
  schema: "src/common/db/prisma",
  migrations: {
    path: "src/common/db/prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
