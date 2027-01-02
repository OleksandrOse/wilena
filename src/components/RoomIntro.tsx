import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { fadeUp, stagger } from "../utils/animations";
import type { ROOMS } from "../data/rooms";

type Room = (typeof ROOMS)[string];

export default function RoomIntro({ room, roomKey }: { room: Room; roomKey: string }) {
  const { t } = useTranslation();

  return (
    <div className="rp-top">
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
        <motion.span className="rp-tag" variants={fadeUp}>Wilena Apartments · Villach Warmbad</motion.span>
        <motion.h1 className="rp-title" variants={fadeUp}>{room.name}</motion.h1>
        <motion.p className="rp-tagline" variants={fadeUp}>{t("roomData.tagline")}</motion.p>
        <motion.div className="rp-stats" variants={fadeUp}>
          <div className="rp-stat"><span>🏠</span><strong>{room.size} m²</strong><span>{t("roomPage.area")}</span></div>
          <div className="rp-stat">
            <span>👥</span>
            <strong>{t("roomPage.upTo")} {room.capacity} {t("roomPage.guestsWord", { defaultValue: "Gäste" })}</strong>
            <span>{t("roomPage.cotAvailable", { defaultValue: "Gitterbett verfügbar" })}</span>
          </div>
          <div className="rp-stat"><span>🛏️</span><strong>{room.bedrooms}</strong><span>{t("roomPage.rooms")}</span></div>
          <div className="rp-stat"><span>🅿️</span><strong>&nbsp;</strong><span>{t("roomPage.parking")}</span></div>
        </motion.div>
        <motion.div className="rp-divider" variants={fadeUp} />
        <motion.h2 className="rp-section-title" variants={fadeUp}>{t("roomPage.about")}</motion.h2>
        <motion.p className="rp-desc" variants={fadeUp}>{t(`roomData.apartments.${roomKey}.description`, { defaultValue: room.description })}</motion.p>
      </motion.div>
    </div>
  );
}
