import { cleanEnv, str, port, url, num } from "envalid";

export const env = cleanEnv(process.env, {
  NODE_ENV: str({
    choices: ["development", "production", "test"],
    default: "development",
  }),
  PORT: port({ default: 5000 }),

  MONGODB_URI: url(),
  REDIS_URL: url(),

  JWT_PRIVATE_KEY: str(),
  JWT_PUBLIC_KEY: str(),
  JWT_ACCESS_EXPIRES_IN: str({ default: "15m" }),
  JWT_REFRESH_EXPIRES_IN: str({ default: "7d" }),

  COOKIE_SECRET: str(),

  CLOUDINARY_CLOUD_NAME: str(),
  CLOUDINARY_API_KEY: str(),
  CLOUDINARY_API_SECRET: str(),

  PAYPAL_CLIENT_ID: str(),
  PAYPAL_CLIENT_SECRET: str(),
  PAYPAL_WEBHOOK_ID: str(),
  PAYPAL_MODE: str({ choices: ["sandbox", "live"], default: "sandbox" }),

  BREVO_API_KEY: str({ default: "" }),
  EMAIL_FROM_NAME: str({ default: "VPT Platform" }),
  EMAIL_FROM_ADDRESS: str({ default: "noreply@vpt.dev" }),

  APP_DOMAIN: str({ default: "localhost" }),
  FRONTEND_URL: str({ default: "http://localhost:5173" }),

  RATE_LIMIT_WINDOW_MS: num({ default: 900000 }),
  RATE_LIMIT_MAX: num({ default: 300 }),
});
