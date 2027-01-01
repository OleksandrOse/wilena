import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useOfferText } from "../data/useOfferText";
import { eur } from "../data/roomPageConstants";
import type { RoomBooking } from "../data/useRoomBooking";

export default function PriceSummary({ b }: { b: RoomBooking }) {
  const { t } = useTranslation();
  const offerText = useOfferText();
  const onRequest = t("discountPicker.onRequest", { defaultValue: "nach Anfrage" });

  return (
    <motion.div className="rp-card__summary"
      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
    >
      <div className="rp-card__summary-row">
        <span>€{b.effectiveRoom.pricePerNight} × {t("modalBooking.nights", { count: b.nights })}</span>
        <span>€{b.totalPrice}</span>
      </div>
      <div className="rp-card__summary-row">
        <span>{t("roomPage.taxRow", { persons: b.kurtaxPayers, nightsText: t("modalBooking.nights", { count: b.nights }) })}</span>
        <span>€{eur(b.kurtaxTotal)}</span>
      </div>
      {b.guests.hasDog && (
        <div className="rp-card__summary-row">
          <span>🐕 {t("modalBooking.pet")}</span>
          <span>€{b.petFee}</span>
        </div>
      )}
      {b.guests.hasCot && (
        <div className="rp-card__summary-row">
          <span>🛏️ {t("roomPage.cot", { defaultValue: "Gitterbett" })}</span>
          <span>€{b.cotFee}</span>
        </div>
      )}
      {b.isNonRefundable && b.rateDiscount > 0 && (
        <div className="rp-card__summary-row">
          <span>
            {b.rateType === "early"
              ? t("roomPage.rateEarly", { defaultValue: "Frühbucher-Tarif" })
              : t("modalBooking.nrDiscount")}
          </span>
          <span>–€{eur(b.rateDiscount)}</span>
        </div>
      )}
      {b.selectedDiscount && (
        <div className="rp-card__summary-row">
          <span>{b.selectedDiscount.icon} {offerText.discount(b.selectedDiscount).title}</span>
          <span>{onRequest}</span>
        </div>
      )}
      {b.selectedPackage && (
        <div className="rp-card__summary-row">
          <span>{offerText.pkg(b.selectedPackage).tag}</span>
          <span>{onRequest}</span>
        </div>
      )}
      <div className="rp-card__summary-total">
        <span>{t("modalBooking.total")}</span>
        <strong>€{eur(b.grandTotal)}</strong>
      </div>
      {/* <p className="rp-card__note">{t("roomPage.taxNote")}</p> */}
    </motion.div>
  );
}
