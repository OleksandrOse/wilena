import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ROOMS } from "../data/rooms";
import { Guests } from "../types/Guests";
import { BookingSummary } from "../components/ModalBooking";
import { discounts, packages } from "../data/discounts";
import { checkDiscountEligibility, checkPackageEligibility } from "../utils/discountUtils";
import { Discount } from "../types/Discount";
import { Package } from "../types/Package";
import { isoDate, addDays, nightsBetween, rangesOverlap, fetchRoomPricing } from "../utils/pricing";
import { ServerRoom } from "../services/serverRoomService";
import {
  AvailabilityStatus,
  RateType,
  KURTAX_RATE_PER_NIGHT,
  KURTAX_MIN_AGE,
  PET_FEE,
  COT_FEE,
  EARLY_BOOKING_DAYS,
  NR_DISCOUNT_RATE,
  round2,
} from "./roomPageConstants";

type Room = (typeof ROOMS)[string];

export function useRoomBooking(id: string, room: Room) {
  const [searchParams] = useSearchParams();

  const [serverRoom, setServerRoom] = useState<ServerRoom | null>(null);
  const [priceLoading, setPriceLoading] = useState(true);
  const [priceError, setPriceError] = useState(false);
  const [thankYouOpen, setThankYouOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setPriceLoading(true);
    setPriceError(false);

    fetchRoomPricing(id).then((data) => {
      if (cancelled) return;
      if (data) {
        setServerRoom(data);
      } else {
        setServerRoom(null);
        setPriceError(true);
      }
      setPriceLoading(false);
    });

    return () => { cancelled = true; };
  }, [id]);

  const effectiveRoom = useMemo(() => ({
    ...room,
    pricePerNight: serverRoom?.pricePerNight ?? room.pricePerNight,
    dayPrices: serverRoom?.dayPrices ?? room.dayPrices,
    bookedRanges: serverRoom?.bookedRanges ?? room.bookedRanges,
  }), [room, serverRoom]);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [guests, setGuests] = useState<Guests>({ adults: 2, children: 0, childrenAges: [], hasDog: false });
  const [status, setStatus] = useState<AvailabilityStatus>("idle");
  const [calOpen, setCalOpen] = useState(false);
  const [selectingFrom, setSelectingFrom] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState<Discount | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [rateType, setRateType] = useState<RateType>("flexible");
  const [wishes, setWishes] = useState("");

  const nights = useMemo(() => (!from || !to) ? 0 : nightsBetween(new Date(from), new Date(to)), [from, to]);

  const totalPrice = useMemo(() => {
    if (!from || !to || nights <= 0) return 0;
    const dpMap: Record<string, number> = {};
    (effectiveRoom.dayPrices ?? []).forEach(dp => { dpMap[dp.date] = dp.price; });
    let total = 0; let cur = new Date(from); const end = new Date(to);
    while (cur < end) { total += dpMap[isoDate(cur)] ?? effectiveRoom.pricePerNight; cur = addDays(cur, 1); }
    return total;
  }, [from, to, nights, effectiveRoom]);

  const kurtaxPayers = useMemo(() => {
    const childrenPayers = guests.childrenAges.filter((age) => age >= KURTAX_MIN_AGE).length;
    return guests.adults + childrenPayers;
  }, [guests]);

  const kurtaxTotal = useMemo(() => {
    if (nights <= 0) return 0;
    return kurtaxPayers * nights * KURTAX_RATE_PER_NIGHT;
  }, [kurtaxPayers, nights]);

  const discountEligibility = useMemo(() => {
    if (!selectedDiscount) return null;
    return checkDiscountEligibility(selectedDiscount, { from, nights });
  }, [selectedDiscount, from, nights]);

  const discountAmount = useMemo(() => {
    // Weitere Rabatte werden nur auf Anfrage gewährt – der Preis ändert sich nicht automatisch.
    return 0;
  }, []);

  const packageEligibility = useMemo(() => {
    if (!selectedPackage) return null;
    return checkPackageEligibility(selectedPackage, nights);
  }, [selectedPackage, nights]);

  const petFee = guests.hasDog ? PET_FEE : 0;
  const cotFee = guests.hasCot ? COT_FEE : 0;

  // "Frühbucher-Tarif": wie "Nicht erstattbar" (–10 %, keine Stornierung), aber nur bei Buchung >= 30 Tage vor Anreise
  const daysUntilArrival = useMemo(() => {
    if (!from) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const [y, m, d] = from.split("-").map(Number);
    return Math.round((new Date(y, m - 1, d).getTime() - today.getTime()) / 86400000);
  }, [from]);
  const earlyEligible = daysUntilArrival === null || daysUntilArrival >= EARLY_BOOKING_DAYS;

  useEffect(() => {
    if (rateType === "early" && !earlyEligible) setRateType("flexible");
  }, [rateType, earlyEligible]);

  const isNonRefundable = rateType === "nonrefundable" || rateType === "early";
  const rateDiscount = isNonRefundable ? round2(totalPrice * NR_DISCOUNT_RATE) : 0;

  const grandTotal = round2(totalPrice + kurtaxTotal + petFee + cotFee - discountAmount - rateDiscount);

  const handleRateChange = (r: RateType) => {
    setRateType(r);
    if (r === "nonrefundable" || r === "early") {
      setSelectedDiscount(null);
      setSelectedPackage(null);
    }
  };

  const handleCalSelect = (iso: string) => {
    if (selectingFrom || (from && to) || !from) {
      setFrom(iso); setTo(""); setSelectingFrom(false); setStatus("idle");
    } else {
      if (iso <= from) { setFrom(iso); setTo(""); return; }
      setTo(iso); setSelectingFrom(true); setCalOpen(false);
    }
  };

  const openCal = (isFrom: boolean) => { setSelectingFrom(isFrom); setCalOpen(true); };
  const closeCal = () => setCalOpen(false);

  const handleBookClick = () => {
    if (!from || !to || nights <= 0) {
      setStatus("invalid");
      return;
    }
    const f = new Date(from), t = new Date(to);
    const booked = effectiveRoom.bookedRanges.some(r =>
      rangesOverlap(f, t, new Date(r.from), new Date(r.to))
    );
    if (booked) {
      setStatus("unavailable");
      return;
    }
    setStatus("available");
    setBookingOpen(true);
  };

  // Nach erfolgreicher Buchung: Eingaben auf der Seite zurücksetzen und Dankeschön-Fenster öffnen
  const resetBooking = () => {
    setFrom("");
    setTo("");
    setSelectingFrom(true);
    setCalOpen(false);
    setStatus("idle");
    setGuests({ adults: 2, children: 0, childrenAges: [], hasDog: false, hasCot: false });
    setSelectedDiscount(null);
    setSelectedPackage(null);
    setRateType("flexible");
    setWishes("");
  };

  const handleBookingSuccess = () => {
    resetBooking();
    setThankYouOpen(true);
  };

  const bookingSummary: BookingSummary | null = useMemo(() => {
    if (status !== "available" || !from || !to || nights <= 0) return null;
    return {
      roomId: id,
      roomName: room.name,
      dateFrom: from,
      dateTo: to,
      nights,
      guests,
      pricePerNight: effectiveRoom.pricePerNight,
      roomTotal: totalPrice,
      kurtaxTotal,
      petFee,
      cotFee,
      rateType,
      rateDiscount: rateDiscount > 0 ? rateDiscount : undefined,
      discountTitle: selectedDiscount?.title,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      discountManualReview: selectedDiscount ? true : undefined,
      wishes: wishes.trim() || undefined,
      grandTotal,
    };
  }, [status, from, to, nights, id, room.name, guests, effectiveRoom.pricePerNight, totalPrice, kurtaxTotal, petFee, cotFee, rateType, rateDiscount, wishes, selectedDiscount, discountAmount, discountEligibility, grandTotal]);

  useEffect(() => {
    const qFrom = searchParams.get("from");
    const qTo = searchParams.get("to");
    const qAdults = searchParams.get("adults");
    const qChildren = searchParams.get("children");
    const qDog = searchParams.get("dog");
    const qChildrenAges = searchParams.get("childrenAges");
    const qDiscount = searchParams.get("discount");
    const qPackage = searchParams.get("package");
    const qRate = searchParams.get("rate");
    const nonRefundableFromUrl = qRate === "nonrefundable" || qRate === "early";
    if (nonRefundableFromUrl) setRateType(qRate === "early" ? "early" : "nonrefundable");

    if (qFrom) setFrom(qFrom);
    if (qTo) setTo(qTo);

    if (qAdults || qChildren || qDog || qChildrenAges) {
      setGuests((g) => {
        const ages = qChildrenAges
          ? qChildrenAges.split(",").map((n) => Number(n) || 0)
          : g.childrenAges;
        return {
          ...g,
          adults: qAdults ? Number(qAdults) : g.adults,
          children: qChildren ? Number(qChildren) : (qChildrenAges ? ages.length : g.children),
          childrenAges: ages,
          hasDog: qDog ? qDog === "true" : g.hasDog,
        };
      });
    }

    if (qDiscount && !nonRefundableFromUrl) {
      const d = discounts.find((x) => x.title === qDiscount);
      if (d) setSelectedDiscount(d);
    }
    if (qPackage && !nonRefundableFromUrl) {
      const p = packages.find((x) => x.title === qPackage);
      if (p) setSelectedPackage(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    effectiveRoom, priceLoading, priceError,
    from, to, guests, setGuests, wishes, setWishes,
    rateType, isNonRefundable, handleRateChange,
    selectedDiscount, setSelectedDiscount, selectedPackage, setSelectedPackage,
    calOpen, selectingFrom, openCal, closeCal, handleCalSelect,
    nights, totalPrice, kurtaxPayers, kurtaxTotal, petFee, cotFee, rateDiscount,
    discountEligibility, discountAmount, packageEligibility, grandTotal,
    earlyEligible, daysUntilArrival,
    status, handleBookClick, bookingSummary,
    bookingOpen, setBookingOpen, thankYouOpen, setThankYouOpen,
    handleBookingSuccess, resetBooking,
  };
}

export type RoomBooking = ReturnType<typeof useRoomBooking>;
