import { usePreferences, type Language } from "@/contexts/Preferences";
import en from "./en";
import ru from "./ru";
import uz from "./uz";

type MessageKey = keyof typeof en;
type Placeholders<Text extends string> =
  Text extends `${string}{${infer Name}}${infer Rest}` ? Name | Placeholders<Rest> : never;
type ArgumentsFor<Key extends MessageKey> = Placeholders<(typeof en)[Key]> extends never
  ? []
  : [values: Record<Placeholders<(typeof en)[Key]>, string | number>];

const messages: Record<Language, Record<MessageKey, string>> = { en, ru, uz };

export function useMessages() {
  const { language } = usePreferences();
  const dictionary = messages[language] ?? en;

  return function msg<Key extends MessageKey>(key: Key, ...args: ArgumentsFor<Key>): string {
    const template = dictionary[key];
    const values: Record<string, string | number> | undefined = args[0];
    if (!values) return template;
    return template.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));
  };
}
