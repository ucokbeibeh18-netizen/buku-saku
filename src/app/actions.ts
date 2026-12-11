"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function toggleDailyHabit(formData: FormData) {
  const habitId = formData.get("habitId");
  if (typeof habitId !== "string" || habitId.length === 0) {
    throw new Error("ID kebiasaan tidak valid.");
  }

  const habit = await prisma.dailyHabit.findUnique({ where: { id: habitId } });
  if (!habit) {
    throw new Error("Kebiasaan tidak ditemukan.");
  }

  await prisma.dailyHabit.update({
    where: { id: habit.id },
    data: { isCompleted: !habit.isCompleted },
  });

  revalidatePath("/dashboard");
}
