import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "./Breadcrumbs";
import type { ROOMS } from "../data/rooms";

type Room = (typeof ROOMS)[string];

export default function RoomHero({ room }: { room: Room }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="rp-hero">
      <img src={room.images[0]} alt={room.name} className="rp-hero__img" />
      <div className="rp-hero__gradient" />
      <button className="rp-hero__back" onClick={() => navigate(-1)}>← {t("common.back")}</button>

      <div className="rp-hero__breadcrumbs">
        <Breadcrumbs />
      </div>

      <div className="rp-hero__title-bar">
        <div>{/* ... */}</div>
      </div>
    </div>
  );
}
