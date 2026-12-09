import { redisClient } from "../../infrastructure/cache/redis.js";
import { RedisKeys } from "../../shared/constants/redis-keys.js";

import type { ISession } from "./session.types.js";
import type { ISessionRepository } from "./session.repository.interface.js";

export class SessionRepository implements ISessionRepository {
  async create(session: ISession, ttl: number): Promise<void> {
    await redisClient.set(RedisKeys.SESSION(session.id), JSON.stringify(session), {
      EX: ttl,
    });
  }

  async findById(sessionId: string): Promise<ISession | null> {
    const data = await redisClient.get(RedisKeys.SESSION(sessionId));

    if (!data) {
      return null;
    }

    return JSON.parse(data) as ISession;
  }

  async exists(sessionId: string): Promise<boolean> {
    const result = await redisClient.exists(RedisKeys.SESSION(sessionId));

    return result === 1;
  }

  async rotate(session: ISession, expectedTokenHash: string): Promise<boolean> {
    const script = `
      local data = redis.call("GET", KEYS[1])

      if not data then
        return 0
      end

      local current = cjson.decode(data)

      if current.refreshTokenHash ~= ARGV[1] then
        return 0
      end

      local result = redis.call(
        "SET",
        KEYS[1],
        ARGV[2],
        "XX",
        "KEEPTTL"
      )

      if not result then
        return 0
      end

      return 1
    `;

    const result = await redisClient.eval(script, {
      keys: [RedisKeys.SESSION(session.id)],
      arguments: [expectedTokenHash, JSON.stringify(session)],
    });

    return result === 1;
  }

  async delete(sessionId: string): Promise<void> {
    await redisClient.del(RedisKeys.SESSION(sessionId));
  }
}
