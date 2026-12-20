import { useState } from "react";
import { useTranslation, Trans } from "react-i18next";
import { WISHES_MAX } from "../data/roomPageConstants";

// Besondere Wünsche (optional)
export default function WishesField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const visible = open || value.length > 0;

  return (
    <div className="rp-wishes">
      {!visible ? (
        <button type="button" className="rp-wishes__toggle" onClick={() => setOpen(true)}>
          <span aria-hidden="true">+</span> <Trans i18nKey="roomPage.wishesAdd" components={{ em: <em /> }} />
        </button>
      ) : (
        <>
          <label className="rp-wishes__label" htmlFor="rp-wishes">
            <Trans i18nKey="roomPage.wishesLabel" components={{ em: <em /> }} />
          </label>
          <textarea
            id="rp-wishes"
            className="rp-wishes__input"
            rows={3}
            maxLength={WISHES_MAX}
            placeholder={t("roomPage.wishesPlaceholder")}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            autoFocus={open && value.length === 0}
          />
          <div className="rp-wishes__meta">
            <span>{t("roomPage.wishesNote")}</span>
            <span>{value.length} / {WISHES_MAX}</span>
          </div>
        </>
      )}
    </div>
  );
}
