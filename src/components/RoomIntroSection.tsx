import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FloorPlan166 } from "./FloorPlan166";
import { FloorPlan172 } from "./FloorPlan172";
import { fadeUp, stagger } from "../utils/animations";
import type { ROOMS } from "../data/rooms";
import { GOOD_TO_KNOW_KEYS } from "../data/roomPageConstants";

type Room = (typeof ROOMS)[string];

export function RoomAmenities({ room }: { room: Room }) {
  const { t } = useTranslation();
  return (
    <div className="rp-full">
      <motion.h2 className="rp-section-title"
        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
      >
        {t("roomPage.amenities")}
      </motion.h2>
      <motion.div className="rp-amenities"
        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
      >
        {room.amenities.map(a => (
          <motion.div key={a.label} className="rp-amenity" variants={fadeUp}>
            <span className="rp-amenity__icon">{a.icon}</span>
            <span className="rp-amenity__label">{a.label}</span>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export function RoomGoodToKnow() {
  const { t } = useTranslation();
  return (
    <div className="rp-full">
      <motion.h2 className="rp-section-title"
        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
      >
        {t("roomPage.goodToKnow")}
      </motion.h2>
      <motion.div className="rp-know"
        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
      >
        <ul className="rp-know__list">
          {GOOD_TO_KNOW_KEYS.map((k) => (
            <li key={k}>{t(`roomPage.${k}`)}</li>
          ))}
        </ul>
        <div className="rp-know__links">
          <Link to="/hausordnung">{t("roomPage.houseRulesLink")}</Link>
          <Link to="/stornobedingungen">{t("roomPage.flexTermsLink")}</Link>
        </div>
      </motion.div>
    </div>
  );
}

export function RoomFloorPlan({ roomKey }: { roomKey: string }) {
  const { t } = useTranslation();
  return (
    <div className="rp-full">
      <motion.h2 className="rp-section-title"
        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
      >
        {t("roomPage.floorplan")}
      </motion.h2>
      <motion.div className="rp-floorplan"
        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
      >
        {roomKey === "2" ? <FloorPlan172 /> : <FloorPlan166 />}
      </motion.div>
    </div>
  );
}
