import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FloorPlan166 } from "./FloorPlan166";
import { FloorPlan172 } from "./FloorPlan172";
import { fadeUp, stagger } from "../utils/animations";
import { GOOD_TO_KNOW_KEYS } from "../data/roomPageConstants";

// Ausstattung je Apartment ("1" = 166, "2" = 172); Texte DE/EN in roomData.amenities.*
const AMENITIES: { id: string; icon: string }[] = [
  { id: "ac", icon: "❄️" }, { id: "safe", icon: "🔐" }, { id: "heating", icon: "🔥" },
  { id: "kitchen", icon: "🍳" }, { id: "wifi", icon: "📶" }, { id: "parking", icon: "🅿️" },
  { id: "balcony", icon: "🌿" }, { id: "cot", icon: "👶" }, { id: "iron", icon: "👔" },
  { id: "hairdryer", icon: "💨" }, { id: "therme", icon: "♨️" },
];
const AMENITIES_BY_ROOM: Record<string, { id: string; icon: string }[]> = {
  "1": [...AMENITIES, { id: "gardenView", icon: "🌳" }],
  "2": AMENITIES,
};

export function RoomAmenities({ roomKey }: { roomKey: string }) {
  const { t } = useTranslation();
  const list = AMENITIES_BY_ROOM[roomKey] ?? AMENITIES_BY_ROOM["1"];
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
        {list.map(a => (
          <motion.div key={a.id} className="rp-amenity" variants={fadeUp}>
            <span className="rp-amenity__icon">{a.icon}</span>
            <span className="rp-amenity__label">{t(`roomData.amenities.${a.id}`)}</span>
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
