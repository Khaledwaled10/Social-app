import { Redis } from "@upstash/redis";
import { env } from "../../common/config/env";

export interface ICacheProvider {
  set(key: string, value: string, ttl?: number): Promise<void>;
  get(key: string): Promise<string | null>;
  del(key: string): Promise<void>;

  zadd(key: string, score: number, member: string): Promise<void>;
  zrange(
    key: string,
    start: number,
    stop: number,
    reverse?: boolean
  ): Promise<string[]>;
  zrem(key: string, member: string): Promise<void>;
}

export class RediasCacheProvider implements ICacheProvider {
  private readonly client: Redis;

  constructor() {
    this.client = new Redis({
      url: env.upstash.url,
      token: env.upstash.redis_token,
    });
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl !== undefined) {
      await this.client.set(key, value, { ex: ttl });
      return;
    }

    await this.client.set(key, value);
  }

  async get(key: string): Promise<string | null> {
    const value = await this.client.get<string | number>(key);
    return value === null ? null : String(value);
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async zadd(key: string, score: number, member: string): Promise<void> {
    await this.client.zadd(key, { score, member });
  }

  async zrange(
    key: string,
    start: number,
    stop: number,
    reverse = false
  ): Promise<string[]> {
    const values = await this.client.zrange<string[]>(
      key,
      start,
      stop,
      reverse ? { rev: true } : undefined
    );

    return values.map(String);
  }

  async zrem(key: string, member: string): Promise<void> {
    await this.client.zrem(key, member);
  }
}

export const cacheProvider = new RediasCacheProvider();