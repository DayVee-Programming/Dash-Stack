import type { Translate } from "@/contexts/Preferences";

export type Folder = "inbox" | "sent" | "draft" | "spam" | "bin" | "archive";
const folderViews: FolderView[] = ["inbox", "sent", "draft", "spam", "bin", "archive", "starred", "important"];
export type FolderView = Folder | "starred" | "important";
export type View = FolderView | string[];
export type Label = { id: string; name: string };
export type MailText = string | [string, string, string];

export type Attachment = { id: string; name: string };
export type Message = {
  text: MailText;
  time: string;
  outgoing?: boolean;
  files?: Attachment[];
};

export type Thread = {
  id: string;
  name: string;
  address: string;
  subject: MailText;
  folder: Folder;
  label?: string;
  starred?: boolean;
  important?: boolean;
  previousFolder?: Folder;
  messages: Message[];
};

export const translate = (value: MailText, t: Translate) =>
  typeof value === "string" ? value : t(...value);

export function mailView(params: URLSearchParams, labels: Label[]): View {
  const requested = new Set(params.getAll("label"));
  const selected = labels.filter(({ id }) => requested.has(id)).map(({ id }) => id);
  if (selected.length) return selected;
  return folderViews.find((folder) => folder === params.get("folder")) ?? "inbox";
}

export function listByView(threads: Thread[], view: View) {
  return threads.filter((thread) => {
    if (thread.folder === "bin" || thread.folder === "spam") return thread.folder === view;
    if (Array.isArray(view)) return thread.label && view.includes(thread.label);
    if (view === "starred") return thread.starred;
    if (view === "important") return thread.important;
    if (view === "sent") return thread.folder === "sent" || thread.messages.some((message) => message.outgoing);
    return thread.folder === view;
  });
}

export function move(thread: Thread, folder: Folder): Thread {
  if (folder === thread.folder) return thread;
  return { ...thread, folder, previousFolder: thread.folder };
}

export function mailTime(time: string, language: string) {
  if (!time.includes("T")) {
    if (language.startsWith("en")) return time;
    const [hours, minutes, period] = time.split(/[: ]/);
    const hour = Number(hours) % 12 + (period.toLowerCase() === "pm" ? 12 : 0);
    return `${String(hour).padStart(2, "0")}:${minutes}`;
  }
  return new Date(time).toLocaleTimeString(language, { hour: "2-digit", minute: "2-digit" });
}

const subjects: MailText[] = [
  ["Our Bachelor of Commerce program is ACBSP-accredited.", "Наша программа бакалавриата аккредитована ACBSP.", "Bizning biznes bakalavriat dasturimiz ACBSP akkreditatsiyasidan o‘tdi."],
  ["Get Best Advertiser In Your Side Pocket", "Реклама у вас под рукой", "Reklama imkoniyatlari doim yoningizda"],
  ["Vacation Home Rental Success", "Успешная аренда дома на отпуск", "Dam olish uchun uy ijarasi"],
  ["Free Classifieds Using Them To Promote Your Stuff Online", "Как продвигать товары с помощью бесплатных объявлений", "Mahsulotlaringizni bepul e’lonlar orqali targ‘ib qiling"],
  ["Enhance Your Brand Potential With Giant Advertising Blimps", "Реклама бренда на дирижаблях", "Havo kemalari yordamida brendingizni targ‘ib qiling"],
  ["Always Look On The Bright Side Of Life", "Смотрите на жизнь с оптимизмом", "Hayotning yorqin tomonlarini ko‘ring"],
  ["Curling Irons Are As Individual As The Women Who Use Them", "Как выбрать щипцы для завивки", "Soch jingalaklagichni qanday tanlash kerak"],
  ["Our next team meeting", "Следующая встреча команды", "Jamoamizning keyingi uchrashuvi"],
  ["Quarterly sales report", "Квартальный отчёт о продажах", "Choraklik savdo hisoboti"],
  ["Your delivery is on its way", "Ваш заказ в пути", "Buyurtmangiz yo‘lda"],
];

// A small mailbox with real page boundaries. Keep sample copy translatable after saving a reply.
const samples: [string, number, string, string?, Folder?][] = [
  ["Jullu Jalal", 0, "8:38 AM", "primary"],
  ["Minerva Barnett", 1, "8:13 AM", "work"],
  ["Peter Lewis", 2, "7:52 PM", "friends"],
  ["Anthony Briggs", 3, "7:52 PM"],
  ["Clifford Morgan", 4, "4:13 PM", "social"],
  ["Cecilia Webster", 5, "3:52 PM", "friends"],
  ["Harvey Manning", 6, "2:30 PM"],
  ["Willie Blake", 0, "8:38 AM", "primary"],
  ["Minerva Barnett", 1, "8:13 AM", "work"],
  ["Fanny Weaver", 3, "7:52 PM"],
  ["Olga Hogan", 4, "4:13 PM", "social"],
  ["Lora Houston", 2, "7:52 PM", "friends"],
  ["Bill Hoffman", 7, "2:15 PM", "work"],
  ["Maya Kelly", 8, "1:50 PM", "work"],
  ["Robin Mason", 9, "1:37 PM", "primary"],
  ["Carrie White", 7, "1:15 PM", "work", "sent"],
  ["Ken Adams", 8, "12:45 PM", "work", "draft"],
  ["Arthur Price", 3, "12:30 PM", undefined, "spam"],
  ["Abby Shaw", 9, "11:45 AM", undefined, "bin"],
];

function conversation(): Message[] {
  return [
    {
      text: [
        "I’ve just heard from the design team about our campaign. We’re ready to start the first round of ads, but the schedule has changed slightly. I’d like to confirm the dates with you first.",
        "Команда дизайнеров рассказала о нашей кампании. Мы готовы к первому этапу рекламы, но график немного изменился. Хочу сначала согласовать с вами даты.",
        "Dizayn jamoasidan reklama kampaniyamiz bo‘yicha yangilik oldim. Birinchi bosqichga tayyormiz, lekin jadval biroz o‘zgardi. Avval sanalarni siz bilan kelishib olmoqchiman.",
      ],
      time: "6:30 pm",
    },
    {
      outgoing: true,
      text: [
        "Thanks for the update. Could you send over the details and next steps when you have a moment?",
        "Спасибо за новости. Пришлите, пожалуйста, подробности и дальнейшие шаги, когда будет удобно.",
        "Yangiliklar uchun rahmat. Vaqtingiz bo‘lganda tafsilotlar va keyingi qadamlarni yubora olasizmi?",
      ],
      time: "6:34 pm",
    },
    {
      text: [
        "Of course. I’ll put together the latest figures and the revised schedule this afternoon. Please review them with your team before Friday. We can go over any questions together and agree on a date to move ahead.",
        "Конечно. Сегодня я подготовлю последние данные и обновлённый график. Пожалуйста, обсудите их с командой до пятницы. Затем мы сможем вместе разобрать вопросы и согласовать дату начала работы.",
        "Albatta. Bugun tushdan keyin so‘nggi raqamlar va yangilangan jadvalni tayyorlayman. Iltimos, ularni juma kunigacha jamoangiz bilan ko‘rib chiqing. Keyin savollarni muhokama qilib, ish boshlash sanasini kelishib olamiz.",
      ],
      time: "6:38 pm",
    },
  ];
}

export const initialMail: Thread[] = samples.map(([name, topic, time, label, folder = "inbox"], i) => {
  const subject = subjects[topic];
  const address = name.toLowerCase().replace(" ", ".") + "@example.com";
  return {
    id: String(i),
    name,
    address,
    subject,
    label,
    folder,
    starred: [3, 6, 9].includes(i),
    important: [0, 2, 7].includes(i),
    messages: i === 1 ? conversation() : [{ text: subject, time, outgoing: folder === "sent" }],
  };
});
