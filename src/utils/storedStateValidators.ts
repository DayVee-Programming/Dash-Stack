import { palettes, productImages } from "@/data/products";
import { defaultSettings } from "@/data/settings";
import { languages } from "@/contexts/Preferences";
import type { Folder } from "@/features/inbox/mail";

type Fields = Record<string, unknown>;

function record(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function string(value: unknown): value is string {
  return typeof value === "string";
}

function nonempty(value: unknown): value is string {
  return string(value) && value.trim().length > 0;
}

function text(value: unknown) {
  return string(value) || (Array.isArray(value) && value.length === 3 && value.every(string));
}

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function settings(value: unknown) {
  if (!record(value)) return defaultSettings;
  const result = { ...defaultSettings };
  for (const key of Object.keys(result) as (keyof typeof result)[]) {
    const field = value[key];
    if (string(field) && (key === "logo" || field.trim())) result[key] = field;
  }
  return result;
}

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

function account(value: unknown) {
  if (!record(value) || !nonempty(value.email) || !nonempty(value.salt) || !uuid.test(value.salt)
    || !string(value.verifier) || !/^[A-Za-z0-9+/]{43}=$/.test(value.verifier)) {
    return null;
  }
  // Retain older credentials but require a fresh sign-in if session metadata is incomplete.
  if (typeof value.remember !== "boolean" || !(value.session === null || (string(value.session) && uuid.test(value.session)))) {
    return { ...value, remember: false, session: null };
  }
  return value;
}

function product(item: Fields) {
  return nonempty(item.name) && nonempty(item.category)
    && typeof item.price === "number" && Number.isFinite(item.price) && item.price >= 0
    && count(item.stock) && count(item.reviews)
    && typeof item.rating === "number" && item.rating >= 0 && item.rating <= 5
    && typeof item.favorite === "boolean" && string(item.colors) && Object.hasOwn(palettes, item.colors)
    && Array.isArray(item.images) && item.images.length > 0
    && item.images.every((image) => string(image) && Object.hasOwn(productImages, image));
}

function person(item: Fields) {
  return nonempty(item.first) && nonempty(item.last) && nonempty(item.email)
    && string(item.phone) && string(item.gender) && string(item.birthday)
    && string(item.photo) && string(item.position);
}

function day(value: unknown): value is string {
  if (!string(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

function calendarEvent(item: Fields) {
  return text(item.title) && day(item.start) && day(item.end) && item.end >= item.start
    && string(item.time) && /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)
    && string(item.address) && string(item.phone) && string(item.photo)
    && Array.isArray(item.attendees) && item.attendees.every(count)
    && count(item.color) && item.color < 4;
}

const folders: Folder[] = ["inbox", "sent", "draft", "spam", "bin", "archive"];

function validTime(time: string) {
  return time.includes("T")
    ? Number.isFinite(Date.parse(time))
    : /^(0?[1-9]|1[0-2]):[0-5]\d [ap]m$/i.test(time);
}

function recoverMessages(item: unknown) {
  if (!record(item) || !Array.isArray(item.messages)) return;
  const messages = item.messages.flatMap((message) => {
    if (!record(message) || !text(message.text) || !string(message.time) || !validTime(message.time)) return [];
    if (message.outgoing !== undefined && typeof message.outgoing !== "boolean") return [];
    if (message.files === undefined) return [message];
    const files = Array.isArray(message.files)
      ? message.files.filter((file) => record(file) && nonempty(file.id) && string(file.name))
      : [];
    return [{ ...message, files }];
  });
  return { ...item, messages };
}

function thread(item: Fields) {
  return string(item.name) && string(item.address) && text(item.subject)
    && folders.includes(item.folder as Folder)
    && (item.previousFolder === undefined || folders.includes(item.previousFolder as Folder))
    && (item.label === undefined || string(item.label))
    && (item.starred === undefined || typeof item.starred === "boolean")
    && (item.important === undefined || typeof item.important === "boolean")
    && Array.isArray(item.messages) && item.messages.length > 0;
}

function rows(value: unknown, valid: (item: Fields) => boolean) {
  if (!Array.isArray(value)) return;
  const ids = new Set<string>();
  const saved = value.filter((item) => {
    if (!record(item) || !nonempty(item.id) || ids.has(item.id) || !valid(item)) return false;
    ids.add(item.id);
    return true;
  });
  // An intentionally emptied list is different from a list of unreadable records.
  if (!value.length || saved.length) return saved;
}

export function validateStoredState(key: string, value: unknown): unknown {
  switch (key) {
    case "dashstack.language":
      return string(value) && Object.hasOwn(languages, value) ? value : undefined;
    case "dashstack.theme":
      return value === "light" || value === "dark" ? value : undefined;
    case "dashstack.signedOut":
      return typeof value === "boolean" ? value : undefined;
    case "dashstack.invoiceRecipient":
      return string(value) ? value : undefined;
    case "dashstack.notificationsRead":
      if (typeof value === "boolean") return value;
      return Array.isArray(value) ? value.filter(string) : undefined;
    case "dashstack.demoAccount":
      return account(value);
    case "dashstack.settings":
      return settings(value);
    case "pricing.trial":
      if (record(value) && string(value.plan) && ["basic", "standard", "premium"].includes(value.plan)
        && count(value.expires) && Number.isFinite(new Date(value.expires).getTime())) return value;
      return null;
    case "dashstack.tasks":
      return rows(value, (task) => text(task.name) && typeof task.done === "boolean" && typeof task.starred === "boolean");
    case "dashstack.contacts":
    case "dashstack.team":
      return rows(value, person);
    case "dashstack.catalog":
      return rows(value, product);
    case "dashstack.events":
      return rows(value, calendarEvent);
    case "inbox.labels":
      return rows(value, (label) => nonempty(label.name));
    case "inbox.threads":
      return Array.isArray(value) ? rows(value.map(recoverMessages), thread) : undefined;
    default:
      return value;
  }
}
