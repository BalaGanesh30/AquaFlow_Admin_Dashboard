import { Notification } from "../models/Notification.js";

async function deliverNotification(notification) {
  const mode = process.env.NOTIFICATION_MODE || "demo";
  const webhookUrl = process.env.NOTIFICATION_WEBHOOK_URL;

  if (mode === "webhook" && webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(notification),
      });

      return {
        status: response.ok ? "sent" : "failed",
        sentAt: new Date(),
      };
    } catch (error) {
      return {
        status: "failed",
        sentAt: new Date(),
      };
    }
  }

  return {
    status: "simulated",
    sentAt: new Date(),
  };
}

export async function queueCustomerNotifications({
  customer,
  order,
  template,
  message,
  channels = ["whatsapp", "sms"],
  metadata,
}) {
  if (!customer?.phone) {
    return [];
  }

  const records = [];

  for (const channel of channels) {
    const delivery = await deliverNotification({
      customerId: customer._id,
      orderId: order?._id,
      channel,
      template,
      recipient: customer.phone,
      message,
      metadata,
    });

    records.push({
      customer: customer._id,
      order: order?._id,
      channel,
      template,
      recipient: customer.phone,
      message,
      metadata,
      ...delivery,
    });
  }

  return Notification.insertMany(records);
}
