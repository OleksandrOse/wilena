import { motion } from "framer-motion";
import { useMemo, useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { CalProps } from "../types/Calprops";
import { isoDate, addDays } from "../utils/pricing";
import { buildMatrix } from "../data/roomPageConstants";

export default function CalendarPopup({ room, from, to, onSelect, onClose, selectingFrom }: CalProps) {
  const { t } = useTranslation();
  const months = t("quickBooking.months", { returnObjects: true }) as unknown as string[];
  const dayNames = t("quickBooking.days", { returnObjects: true }) as unknown as string[];
  const today = new Date();
  const [offset, setOffset] = useState(0);
  const viewDate = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const matrix = buildMatrix(viewDate.getFullYear(), viewDate.getMonth());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [onClose]);

  const dayPriceMap = useMemo(() => {
    const m: Record<string, number> = {};
    (room.dayPrices ?? []).forEach(dp => { m[dp.date] = dp.price; });
    return m;
  }, [room]);

  const bookedSet = useMemo(() => {
    const s = new Set<string>();
    room.bookedRanges.forEach(({ from: bf, to: bt }) => {
      let cur = new Date(bf); const end = new Date(bt);
      while (cur <= end) { s.add(isoDate(cur)); cur = addDays(cur, 1); }
    });
    return s;
  }, [room]);

  const inRange = (iso: string) => from && to && iso > from && iso < to;

  return (
    <motion.div className="rp-cal-popup" ref={ref}
      initial={{ opacity: 0, y: -8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.18 }}
    >
      <div className="rp-cal-popup__header">
        <span>{selectingFrom ? t("quickBooking.pickArrival") : t("quickBooking.pickDeparture")}</span>
        <button onClick={onClose}>✕</button>
      </div>
      <div className="rp-cal-popup__nav">
        <button onClick={() => setOffset(o => Math.max(0, o - 1))} disabled={offset === 0}>‹</button>
        <span>{months[viewDate.getMonth()]} {viewDate.getFullYear()}</span>
        <button onClick={() => setOffset(o => o + 1)}>›</button>
      </div>
      <div className="rp-cal-popup__grid">
        {dayNames.map(d => <div key={d} className="rp-cal-popup__dayname">{d}</div>)}
        {matrix.flat().map((date, i) => {
          if (!date) return <div key={i} className="rp-cal-popup__cell rp-cal-popup__cell--empty" />;
          const iso = isoDate(date);
          const isPast = date < today;
          const isBooked = bookedSet.has(iso);
          const isFrom = iso === from; const isTo = iso === to;
          const price = dayPriceMap[iso] ?? room.pricePerNight;
          return (
            <button key={iso} disabled={isPast || isBooked} onClick={() => onSelect(iso)}
              className={["rp-cal-popup__cell",
                isPast ? "rp-cal-popup__cell--past" : "",
                isBooked ? "rp-cal-popup__cell--booked" : "",
                (isFrom || isTo) ? "rp-cal-popup__cell--selected" : "",
                inRange(iso) ? "rp-cal-popup__cell--range" : "",
              ].filter(Boolean).join(" ")}
            >
              <span className="rp-cal-popup__day">{date.getDate()}</span>
              {!isPast && !isBooked && <span className="rp-cal-popup__price">€{price}</span>}
              {isBooked && <span className="rp-cal-popup__booked">{t("quickBooking.booked")}</span>}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
