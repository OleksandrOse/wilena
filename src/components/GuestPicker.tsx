import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Guests } from "../types/Guests";

export default function GuestPicker({ guests, onChange }: { guests: Guests; onChange: (g: Guests) => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const total = guests.adults + guests.children;

  const setChildrenCount = (v: number) => {
    const ages = [...guests.childrenAges];
    if (v > ages.length) {
      while (ages.length < v) ages.push(0);
    } else {
      ages.length = v;
    }
    onChange({ ...guests, children: v, childrenAges: ages });
  };

  const setChildAge = (index: number, age: number) => {
    const ages = [...guests.childrenAges];
    ages[index] = age;
    onChange({ ...guests, childrenAges: ages });
  };

  const counter = (label: string, sub: string, val: number, min: number, fn: (v: number) => void) => (
    <div className="rp-guests__row">
      <div><div className="rp-guests__label">{label}</div><div className="rp-guests__sub">{sub}</div></div>
      <div className="rp-guests__counter">
        <button onClick={() => fn(Math.max(min, val - 1))} disabled={val <= min}>−</button>
        <span>{val}</span>
        <button onClick={() => fn(val + 1)}>+</button>
      </div>
    </div>
  );

  return (
    <div className="rp-guests" ref={ref}>
      <button className="rp-guests__trigger" onClick={() => setOpen(o => !o)}>
        <div>
          <div className="rp-guests__trigger-label">{t("roomPage.guests")}</div>
          <div className="rp-guests__trigger-val">
            👥 {t("roomPage.guestCount", { count: total })} · {t("roomPage.adultsShort", { count: guests.adults })}{guests.children > 0 ? `, ${t("roomPage.childCount", { count: guests.children })}` : t("roomPage.abbrevDot")}
            {guests.hasDog ? ` · 🐕 ${t("roomPage.dogShort")}` : ""}
            {guests.hasCot ? ` · 🛏️ ${t("roomPage.cotShort", { defaultValue: "Gitterbett" })}` : ""}
          </div>
        </div>
        <span>{open ? "▲" : "▼"}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="rp-guests__dropdown"
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
          >
            {counter(t("roomPage.adults"), t("roomPage.adultsSub"), guests.adults, 1, v => onChange({ ...guests, adults: v }))}
            {counter(t("roomPage.children"), t("roomPage.childrenSub"), guests.children, 0, setChildrenCount)}

            {guests.children > 0 && (
              <div className="rp-guests__ages">
                {guests.childrenAges.map((age, i) => (
                  <div className="rp-guests__age-row" key={i}>
                    <span className="rp-guests__age-label">{t("quickBooking.childAge", { n: i + 1 })}</span>
                    <select
                      className="rp-guests__age-select"
                      value={age}
                      onChange={(e) => setChildAge(i, Number(e.target.value))}
                    >
                      {Array.from({ length: 18 }).map((_, a) => (
                        <option key={a} value={a}>{t("quickBooking.years", { count: a })}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            <div className="rp-guests__row rp-guests__row--dog">
              <div>
                <div className="rp-guests__label">🐕 {t("modalBooking.pet")}</div>
                <div className="rp-guests__sub">{t("quickBooking.dogQuestion")}</div>
              </div>
              <button
                type="button"
                className={`rp-guests__toggle ${guests.hasDog ? "is-on" : ""}`}
                onClick={() => onChange({ ...guests, hasDog: !guests.hasDog })}
                aria-pressed={guests.hasDog}
              >
                <span className="rp-guests__toggle-thumb" />
              </button>
            </div>
            <div className="rp-guests__row rp-guests__row--dog">
              <div>
                <div className="rp-guests__label">🛏️ {t("roomPage.cot", { defaultValue: "Gitterbett" })}</div>
                <div className="rp-guests__sub">{t("roomPage.cotSub", { defaultValue: "Für Babys und Kleinkinder (+10 €)" })}</div>
              </div>
              <button
                type="button"
                className={`rp-guests__toggle ${guests.hasCot ? "is-on" : ""}`}
                onClick={() => onChange({ ...guests, hasCot: !guests.hasCot })}
                aria-pressed={!!guests.hasCot}
              >
                <span className="rp-guests__toggle-thumb" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
