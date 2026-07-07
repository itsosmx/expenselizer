import crypto from "node:crypto";
import { prisma } from "../prisma";

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function sendTiktokConversionEvent(
  userId: string,
  value: number,
  currency: string,
  email?: string
) {
  try {
    const accessToken = process.env.TIKTOK_ACCESS_TOKEN;
    const pixelId = process.env.TIKTOK_PIXEL_ID;

    const eventTime = Math.floor(Date.now() / 1000);

    const userData: Record<string, string> = {
      external_id: sha256(userId),
    };

    if (email) {
      userData.email = sha256(email.toLowerCase().trim());
    }

    const payload = {
      event_source: "WEB",
      event_source_id: pixelId,
      data: [
        {
          event: "Subscribe",
          event_time: eventTime,
          user: userData,
          properties: {
            value,
            currency,
          },
        },
      ],
    };

    const response = await fetch(
      "https://business-api.tiktok.com/open_api/v1.3/event/track/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Access-Token": accessToken || "",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`TikTok API error ${response.status}: ${errorBody}`);
    }
  } catch (error) {
    // Silently swallow errors to avoid breaking payment flow
  }
}


export async function isActiveSubscription(userId: string): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user || !user.paymentSubscriptionId) {
      return false;
    }

    if (user.paymentStatus !== "active") {
      return false;
    }

    return true;

  } catch (error) {
    throw new Error("User is not subscribed", { cause: error });
  }
}