import { isLang, type Lang } from "./i18n";

export type LangParams = Promise<{ lang: string }>;

export async function langOf(params: LangParams): Promise<Lang> {
  const { lang } = await params;
  return isLang(lang) ? lang : "pt";
}
