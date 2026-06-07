import { prisma } from "@/lib/prisma";
import { IUserProfile } from "@/queries/user.query";

export async function getUserByTelegramId(telegramId: string) {
  try {
    const user = await prisma.user.findFirst({
      where: {
        connections: {
          some: {
            provider: 'telegram',
            providerId: telegramId
          }
        }
      }
    });


    return user;

  } catch (error) {
    console.error("Error fetching user by Telegram ID:", error);
    return null;
  }
}

export async function linkUserTelegramAccount(token: string, {
  telegramChatId,
  firstName,
  lastName,
  username
}: {
  telegramChatId: string; firstName: string; lastName: string; username: string
}): Promise<IUserProfile | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { token }
    });

    if (!user) {
      return null;
    }

    await prisma.connection.create({
      data: {
        userId: user.id,
        provider: 'telegram',
        providerId: telegramChatId,
        providerUsername: username
      }
    })
    // await prisma.user.update({
    //   where: { token },
    //   data: { telegramChatId, telegramFirstName: firstName, telegramLastName: lastName, telegramUsername: username }
    // });

    return user;
  } catch (error) {
    console.error("Error linking Telegram account to user:", error);
    return null;
  }
}