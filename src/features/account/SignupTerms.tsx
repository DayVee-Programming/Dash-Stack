import { useState } from "react";
import { Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { usePreferences } from "@/contexts/Preferences";

export default function SignupTerms() {
  const { t, language } = usePreferences();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="flex items-start gap-3 text-sm font-bold">
      <input type="checkbox" id="signup-terms" name="terms" required aria-labelledby="signup-consent"
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent)]" />
      <span id="signup-consent">
        <label htmlFor="signup-terms" className="cursor-pointer">{t("I accept", "Я принимаю", "Men")}</label>{" "}
        <button type="button" className="text-left text-[var(--accent-text)] underline"
          aria-haspopup="dialog" onClick={() => setOpen(true)}>
          {t("terms and conditions", "условия использования", "foydalanish shartlariga")}
        </button>
        {language === "uz" && <label htmlFor="signup-terms" className="cursor-pointer"> roziman</label>}
      </span>
      <Dialog open={open} onClose={close} maxWidth="xs" aria-labelledby="signup-terms-title"
        slotProps={{ paper: { className: "panel !bg-[var(--panel)] !text-[var(--ink)]" } }}>
        <DialogTitle id="signup-terms-title">
          {t("Terms and conditions", "Условия использования", "Foydalanish shartlari")}
        </DialogTitle>
        <DialogContent>
          <p>{t(
            "Use sample details only. This demo stores your name, email, settings and a salted password hash in this browser. Anyone using this browser profile shares the demo data.",
            "Используйте только тестовые данные. Демо хранит имя, почту, настройки и хеш пароля с солью в браузере. Данные доступны всем, кто пользуется этим профилем браузера.",
            "Faqat sinov ma’lumotlarini kiriting. Ism, email, sozlamalar va parolning tasodifiy tuz bilan hisoblangan xeshi shu brauzerda saqlanadi. Bu profildan foydalanganlar demo ma’lumotlarini ko‘ra oladi.",
          )}</p>
        </DialogContent>
        <DialogActions className="!px-6 !pb-5">
          <button type="button" className="secondary-btn" onClick={close}>
            {t("Close", "Закрыть", "Yopish")}
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
