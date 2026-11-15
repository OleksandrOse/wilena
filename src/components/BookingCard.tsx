import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import DiscountPicker from "./DiscountPicker";
import { discounts, packages } from "../data/discounts";
import { fmtDate } from "../utils/pricing";
import CalendarPopup from "./CalendarPopup";
import GuestPicker from "./GuestPicker";
import RatePicker from "./RatePicker";
import WishesField from "./WischesField";
import PriceSummary from "./PriceSummary";
import type { RoomBooking } from "../data/useRoomBooking";

export default function BookingCard({ b }: { b: RoomBooking }) {
  const { t } = useTranslation();

  return (
    <div className="rp-right">
      <motion.div className="rp-card"
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="rp-card__price">
          <span className="rp-card__price-num">
            {b.priceLoading ? "…" : t("roomPage.fromPrice", { price: b.effectiveRoom.pricePerNight })}
          </span>
          <span className="rp-card__price-label">{t("roomPage.perNightSlash")}</span>
        </div>
        {b.priceError && (
          <p className="rp-card__price-note">
            {t("roomPage.priceError")}
          </p>
        )}

        <div className="rp-card__dates">
          <div className="rp-card__date-field" onClick={() => b.openCal(true)}>
            <span className="rp-card__date-label">{t("quickBooking.arrival")}</span>
            <span className={`rp-card__date-val ${b.from ? "" : "rp-card__date-val--placeholder"}`}>
              {b.from ? fmtDate(b.from) : t("quickBooking.pickDate")}
            </span>
          </div>
          <div className="rp-card__date-sep">→</div>
          <div className="rp-card__date-field" onClick={() => b.openCal(false)}>
            <span className="rp-card__date-label">{t("quickBooking.departure")}</span>
            <span className={`rp-card__date-val ${b.to ? "" : "rp-card__date-val--placeholder"}`}>
              {b.to ? fmtDate(b.to) : t("quickBooking.pickDate")}
            </span>
          </div>
        </div>

        <div className="rp-card__cal-wrap">
          <AnimatePresence>
            {b.calOpen && (
              <CalendarPopup room={b.effectiveRoom} from={b.from} to={b.to}
                onSelect={b.handleCalSelect} onClose={b.closeCal}
                selectingFrom={b.selectingFrom} />
            )}
          </AnimatePresence>
        </div>

        <GuestPicker guests={b.guests} onChange={b.setGuests} />

        <RatePicker value={b.rateType} onChange={b.handleRateChange} />

        {b.isNonRefundable ? (
          <p className="rp-rate__nodiscount">
            {t("roomPage.nrNoDiscount")}
          </p>
        ) : (
          <DiscountPicker
            discounts={discounts}
            selected={b.selectedDiscount}
            onChange={b.setSelectedDiscount}
            packages={packages}
            selectedPackage={b.selectedPackage}
            onPackageChange={b.setSelectedPackage}
            from={b.from}
            nights={b.nights}
          />
        )}

        <WishesField value={b.wishes} onChange={b.setWishes} />

        <AnimatePresence>
          {b.from && b.to && b.nights > 0 && <PriceSummary b={b} />}
        </AnimatePresence>

        <button className="rp-card__btn" onClick={b.handleBookClick}>{t("common.bookNow")}</button>

        {b.selectedDiscount && b.discountEligibility && !b.discountEligibility.eligible && (
          <p className="rp-card__discount-warn">{b.discountEligibility.reason}</p>
        )}
        {b.selectedPackage && b.packageEligibility?.reason && (
          <p className="rp-card__discount-warn">{b.packageEligibility.reason}</p>
        )}

        <AnimatePresence mode="wait">
          {b.status === "invalid" && (
            <motion.p key="inv" className="rp-card__msg rp-card__msg--err"
              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {t("roomPage.errInvalid")}
            </motion.p>
          )}
          {b.status === "unavailable" && (
            <motion.p key="unav" className="rp-card__msg rp-card__msg--err"
              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {t("roomPage.errUnavailable")}
            </motion.p>
          )}
        </AnimatePresence>

        <p className="rp-card__note">{t("roomPage.directNote")}</p>
      </motion.div>
    </div>
  );
}
