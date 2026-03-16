import { Client, Environment, OrdersController } from "@paypal/paypal-server-sdk";
import { env } from "./env.js";

const client = new Client({
  clientCredentialsAuthCredentials: {
    oAuthClientId: env.PAYPAL_CLIENT_ID,
    oAuthClientSecret: env.PAYPAL_CLIENT_SECRET,
  },
  environment:
    env.PAYPAL_MODE === "sandbox"
      ? Environment.Sandbox
      : Environment.Production,
});

const ordersController = new OrdersController(client);

export { ordersController, client as paypalClient };