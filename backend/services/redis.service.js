import Redis from "ioredis";

let _client = null;

function getRedisClient() {
  if (_client) return _client;
  const port = Number(process.env.REDIS_PORT);
  if (!process.env.REDIS_HOST || !Number.isInteger(port)) {
    throw new Error(
      "Redis not configured: set REDIS_HOST and REDIS_PORT (number) in .env"
    );
  }
  _client = new Redis({
    host: process.env.REDIS_HOST,
    port,
    password: process.env.REDIS_PASSWORD || undefined,
  });
  _client.on("connect", () => console.log("Redis connected"));
  _client.on("error", (err) => console.error("Redis error:", err.message));
  return _client;
}

// Proxy so existing code using redisClient.get/set still works after first use
const redisClient = new Proxy(
  {},
  {
    get(_, prop) {
      return getRedisClient()[prop];
    },
  }
);

export default redisClient;
