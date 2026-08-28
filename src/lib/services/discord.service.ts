export async function sendDiscordNotification(content: string, embeds?: Array<{
  title?: string;
  description?: string;
  color?: number;
  fields?: Array<{
    name?: string;
    value?: string;
    inline?: boolean;
  }>;
  timestamp?: string;
}>) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn("DISCORD_WEBHOOK_URL is not set");
    return;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content,
        embeds,
      }),
    });

    if (!response.ok) {
      console.error("Failed to send Discord notification:", await response.text());
    }
  } catch (error) {
    console.error("Error sending Discord notification:", error);
  }
}


export async function newUserSignup({ user }: { user: any }) {
  try {
    await sendDiscordNotification("🎉 New User Created", [
      {
        title: "New User Registration",
        description: `A new user has joined!`,
        color: 0x5865F2,
        fields: [
          {
            name: "Name",
            value: user.name || "N/A",
            inline: true,
          },
          {
            name: "Email",
            value: user.email || "N/A",
            inline: true,
          },
          {
            name: "User ID",
            value: user.id || "N/A",
            inline: false,
          },
        ],
        timestamp: new Date().toISOString(),
      },
    ]);
  } catch (error) {

  }
} 