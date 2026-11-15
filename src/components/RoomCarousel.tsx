import { useState, useEffect } from "react";
import type { ROOMS } from "../data/rooms";

type Room = (typeof ROOMS)[string];

export default function RoomCarousel({ room, roomKey }: { room: Room; roomKey: string }) {
  const [activeImg, setActiveImg] = useState(0);
  useEffect(() => setActiveImg(0), [roomKey]);

  return (
    <div className="rp-carousel">
      <div className="rp-carousel__main">
        <div
          key={`bg-${activeImg}`}
          className="rp-carousel__bg"
          style={{ backgroundImage: `url(${room.images[activeImg]})` }}
        />
        <div className="rp-carousel__scrim" />
        <img
          key={activeImg}
          src={room.images[activeImg]}
          alt={`${room.name} ${activeImg + 1}`}
          className="rp-carousel__img"
        />
        {activeImg > 0 && (
          <button className="rp-carousel__arr rp-carousel__arr--l" onClick={() => setActiveImg(i => i - 1)}>‹</button>
        )}
        {activeImg < room.images.length - 1 && (
          <button className="rp-carousel__arr rp-carousel__arr--r" onClick={() => setActiveImg(i => i + 1)}>›</button>
        )}
        <div className="rp-carousel__counter">{activeImg + 1} / {room.images.length}</div>
      </div>
      <div className="rp-carousel__thumbs-wrap">
        <div className="rp-carousel__thumbs">
          {room.images.map((src, i) => (
            <div key={i}
              className={`rp-carousel__thumb ${i === activeImg ? "is-active" : ""}`}
              style={{ backgroundImage: `url(${src})` }}
              onClick={() => setActiveImg(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
