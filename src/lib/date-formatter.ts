import { useLocale } from "next-intl";
import { format as dateFnsFormat } from "date-fns";
import { ar } from "date-fns/locale";

export function useFormatDate() {
  const locale = useLocale();
  const dateLocale = locale === "ar" ? ar : undefined;
  return (date: Date | string | number, formatStr: string) => dateFnsFormat(date, formatStr, { locale: dateLocale });
}
