import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import type { ROOMS } from "../data/rooms";
import "../styles/RoomLightbox.scss";

type Room = (typeof ROOMS)[string];

export default function RoomCarousel({ room, roomKey }: { room: Room; roomKey: string }) {
  const { t } = useTranslation();
  const [activeImg, setActiveImg] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => { setActiveImg(0); setFullscreen(false); }, [roomKey]);

  const total = room.images.length;
  const prev = useCallback(() => setActiveImg((i) => Math.max(0, i - 1)), []);
  const next = useCallback(() => setActiveImg((i) => Math.min(total - 1, i + 1)), [total]);

  // Vollbild: Esc schließt, Pfeiltasten blättern, Seite scrollt nicht im Hintergrund
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [fullscreen, prev, next]);

  // Wischen auf dem Handy
  const [touchX, setTouchX] = useState<number | null>(null);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (dx > 50) prev();
    else if (dx < -50) next();
    setTouchX(null);
  };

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
          className="rp-carousel__img rp-carousel__img--zoomable"
          onClick={() => setFullscreen(true)}
        />
        <button
          type="button"
          className="rp-carousel__expand"
          onClick={() => setFullscreen(true)}
          aria-label={t("roomPage.fullscreen", { defaultValue: "Vollbild" })}
          title={t("roomPage.fullscreen", { defaultValue: "Vollbild" })}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
            <path
              d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        {activeImg > 0 && (
          <button className="rp-carousel__arr rp-carousel__arr--l" onClick={prev}>‹</button>
        )}
        {activeImg < total - 1 && (
          <button className="rp-carousel__arr rp-carousel__arr--r" onClick={next}>›</button>
        )}
        <div className="rp-carousel__counter">{activeImg + 1} / {total}</div>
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

      {fullscreen && createPortal(
        <div
          className="rp-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setFullscreen(false)}
          onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          <button
            type="button"
            className="rp-lightbox__close"
            onClick={() => setFullscreen(false)}
            aria-label={t("common.close")}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <img
            key={activeImg}
            className="rp-lightbox__img"
            src={room.images[activeImg]}
            alt={`${room.name} ${activeImg + 1}`}
            onClick={(e) => e.stopPropagation()}
          />

          {activeImg > 0 && (
            <button
              type="button"
              className="rp-lightbox__arr rp-lightbox__arr--l"
              onClick={(e) => { e.stopPropagation(); prev(); }}
              aria-label="‹"
            >
              ‹
            </button>
          )}
          {activeImg < total - 1 && (
            <button
              type="button"
              className="rp-lightbox__arr rp-lightbox__arr--r"
              onClick={(e) => { e.stopPropagation(); next(); }}
              aria-label="›"
            >
              ›
            </button>
          )}
          <div className="rp-lightbox__counter">{activeImg + 1} / {total}</div>
        </div>,
        document.body
      )}
    </div>
  );
}
