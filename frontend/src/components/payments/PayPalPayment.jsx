import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { paymentsApi } from "../../api/payments.js";
import { toast } from "../../store/toastStore.js";
import { useQueryClient } from "@tanstack/react-query";

export function PayPalPayment({ order, onSuccess }) {
  const queryClient = useQueryClient();
  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;

  if (!clientId || clientId === "your_sandbox_client_id") {
    return (
      <div
        style={{
          padding: "16px",
          background: "var(--color-warning-light)",
          border: "1px solid var(--color-warning)",
          borderRadius: "var(--radius-md)",
          fontSize: 14,
          color: "var(--color-warning)",
        }}
      >
        PayPal client ID not configured. Set VITE_PAYPAL_CLIENT_ID in frontend/.env
      </div>
    );
  }

  return (
    <PayPalScriptProvider
      options={{ clientId, currency: order.currency ?? "USD" }}
    >
      <PayPalButtons
        style={{ layout: "vertical", shape: "rect", label: "pay" }}
        createOrder={async () => {
          const res = await paymentsApi.createPayPalOrder({
            purchaseOrderId: order._id,
          });
          return res.data.orderId;
        }}
        onApprove={async (data) => {
          try {
            const res = await paymentsApi.capturePayPalOrder({
              orderId: data.orderID,
              purchaseOrderId: order._id,
            });
            queryClient.invalidateQueries({ queryKey: ["order", order._id] });
            queryClient.invalidateQueries({ queryKey: ["payments"] });
            toast.success("Payment completed successfully");
            onSuccess?.(res.data.payment);
          } catch (err) {
            toast.error(err.message ?? "Payment capture failed");
          }
        }}
        onError={(err) => {
          console.error("PayPal error:", err);
          toast.error("Payment failed — please try again");
        }}
      />
    </PayPalScriptProvider>
  );
}