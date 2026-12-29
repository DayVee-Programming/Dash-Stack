import en from "../src/locales/en.ts";
import ru from "../src/locales/ru.ts";
import uz from "../src/locales/uz.ts";

function placeholders(locale, key, message) {
  if (typeof message !== "string" || !message.trim()) {
    throw new Error(`${locale}: empty or invalid message for ${key}`);
  }
  const pattern = /\{([a-zA-Z][a-zA-Z0-9_]*)\}/g;
  if (/[{}]/.test(message.replace(pattern, ""))) {
    throw new Error(`${locale}: malformed placeholder in ${key}`);
  }
  return message.match(pattern)?.sort().join(", ") ?? "";
}

for (const [locale, messages] of Object.entries({ ru, uz })) {
  for (const key of new Set([...Object.keys(en), ...Object.keys(messages)])) {
    if (!Object.hasOwn(en, key)) throw new Error(`${locale}: unexpected key ${key}`);
    if (!Object.hasOwn(messages, key)) throw new Error(`${locale}: missing key ${key}`);
    const expected = placeholders("en", key, en[key]);
    const actual = placeholders(locale, key, messages[key]);
    if (actual !== expected) {
      throw new Error(`${locale}: ${key} expected [${expected}], found [${actual}]`);
    }
  }
}

console.log(`Checked ${Object.keys(en).length} messages in en, ru and uz.`);
