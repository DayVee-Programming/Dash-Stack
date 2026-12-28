import { usePreferences } from "@/contexts/Preferences";

export type Person = {
  id: string;
  first: string;
  last: string;
  email: string;
  phone: string;
  gender: string;
  birthday: string;
  photo: string;
  position: string;
};

export function portrait(id: number) {
  return new URL(`../../assets/images/people/${id}.webp`, import.meta.url).href;
}

export function initialPerson(): Person {
  return {
    id: "",
    first: "",
    last: "",
    email: "",
    phone: "",
    gender: "",
    birthday: "",
    photo: "",
    position: "",
  };
}

function person(avatar: number, first: string, last: string, position = ""): Person {
  return {
    ...initialPerson(),
    id: String(avatar),
    first,
    last,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
    gender: avatar % 2 ? "male" : "female",
    photo: portrait(avatar),
    position,
  };
}

export const contacts = [
  person(1, "Jason", "Wood"),
  person(2, "Nora", "Wilson"),
  person(3, "Daniel", "Park"),
  person(4, "Monica", "Wright"),
  person(5, "James", "Cole"),
  person(6, "Sophia", "Chan"),
];

export const members = [
  person(13, "Richard", "Miles", "founder"),
  person(10, "Emma", "Reed", "design"),
  person(7, "Alex", "Wilson", "developer"),
  person(8, "Olivia", "Khan", "manager"),
  person(9, "Aziz", "Karimov", "marketing"),
  person(12, "Amelia", "Jones", "developer"),
  person(11, "Oscar", "Lopez", "designer"),
  person(14, "Laila", "Shah", "support"),
  person(15, "Zain", "Hasan", "manager"),
  person(16, "Sara", "Brown", "designer"),
  person(5, "James", "Cole", "developer"),
  person(6, "Sophia", "Chan", "marketing"),
];

export function usePositions() {
  const { t } = usePreferences();
  const labels: Record<string, string> = {
    founder: t("Founder & CEO", "Основатель и директор", "Asoschi va direktor"),
    design: t("Lead Designer", "Ведущий дизайнер", "Bosh dizayner"),
    developer: t("Developer", "Разработчик", "Dasturchi"),
    manager: t("Project Manager", "Менеджер проекта", "Loyiha menejeri"),
    marketing: t("Marketing", "Маркетинг", "Marketing"),
    designer: t("Designer", "Дизайнер", "Dizayner"),
    support: t("Customer Support", "Поддержка клиентов", "Mijozlar bilan ishlash"),
  };
  return (value: string) => Object.hasOwn(labels, value) ? labels[value] : value;
}
