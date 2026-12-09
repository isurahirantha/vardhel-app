import { getRequestConfig } from "next-intl/server";
import { routing, type SupportedLocale } from "./routing";
import { getUiStringsDictionary } from "@/server/services/ui-strings.service";

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.includes(locale as SupportedLocale)) {
    locale = routing.defaultLocale;
  }

  const messages = await getUiStringsDictionary(locale as SupportedLocale);

  return {
    locale,
    messages,
  };
});
