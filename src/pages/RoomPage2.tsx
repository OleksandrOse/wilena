import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Contact from "../components/Contact";
import ModalBooking from "../components/ModalBooking";
import ModalThankYou from "../components/ModalThankYou";
import { ROOMS } from "../data/rooms";
import RoomHero from "../components/RoomHero";
import RoomIntro from "../components/RoomIntro";
import RoomCarousel from "../components/RoomCarousel";
import BookingCard from "../components/BookingCard";
import { RoomAmenities, RoomGoodToKnow, RoomFloorPlan } from "../components/RoomInfoSections";
import { useRoomBooking } from "../data/useRoomBooking";
import "../styles/RoomPage2.scss";

interface RoomPage2Props { apartmentId?: string; }

const RoomPage2: React.FC<RoomPage2Props> = ({ apartmentId }) => {
  const { t } = useTranslation();
  const { aptId, roomId } = useParams();
  const id = apartmentId ?? aptId ?? roomId ?? "1";
  const room = ROOMS[id] ?? ROOMS["1"];

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [id]);

  const booking = useRoomBooking(id, room);

  return (
    <div className="room-page">
      <Header />

      <RoomHero room={room} />

      <div className="rp-content">
        <RoomIntro room={room} roomKey={id} />

        <div className="rp-middle">
          <RoomCarousel room={room} roomKey={id} />
          <BookingCard b={booking} />
        </div>{/* end rp-middle */}

        <RoomAmenities roomKey={id} />
        <RoomGoodToKnow />
        <RoomFloorPlan roomKey={id} />
        <Contact title={t("roomPage.contactTitle")} />
      </div>

      <Footer />

      <ModalBooking
        isOpen={booking.bookingOpen}
        setIsOpen={booking.setBookingOpen}
        summary={booking.bookingSummary}
        onSuccess={() => booking.setThankYouOpen(true)}
      />

      <ModalThankYou
        isOpen={booking.thankYouOpen}
        setIsOpen={booking.setThankYouOpen}
      />
    </div>
  );
};

export default RoomPage2;
