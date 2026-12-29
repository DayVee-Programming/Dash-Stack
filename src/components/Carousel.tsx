import { useRef, type KeyboardEvent, type ReactElement } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Swiper, SwiperSlide, type SwiperRef } from "swiper/react";
import "swiper/css";

type Props = {
  className: string;
  previousLabel: string;
  nextLabel: string;
  previousIcon: ReactElement;
  nextIcon: ReactElement;
  buttonClassName?: string;
  onChange?: (index: number) => void;
  children: ReactElement[];
};

export default function Carousel({
  className, previousLabel, nextLabel, previousIcon, nextIcon, buttonClassName, onChange, children,
}: Props) {
  const ref = useRef<SwiperRef>(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const single = children.length === 1;

  // Scope arrow keys to the focused carousel, even when several cards are visible.
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (single || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      if (event.key === "ArrowLeft") ref.current?.swiper.slidePrev();
      else ref.current?.swiper.slideNext();
    }
  }

  return (
    <div className={className} onKeyDown={navigate}>
      <button
        type="button"
        className={buttonClassName}
        disabled={single}
        aria-label={previousLabel}
        onClick={() => ref.current?.swiper.slidePrev()}
      >
        {previousIcon}
      </button>
      <Swiper
        ref={ref}
        rewind={!single}
        allowTouchMove={!single}
        speed={reducedMotion ? 0 : 300}
        onSlideChange={swiper => onChange?.(swiper.activeIndex)}
        aria-live="polite"
      >
        {children.map(child => (
          <SwiperSlide key={child.key}>
            {({ isActive }) => <div inert={!isActive}>{child}</div>}
          </SwiperSlide>
        ))}
      </Swiper>
      <button
        type="button"
        className={buttonClassName}
        disabled={single}
        aria-label={nextLabel}
        onClick={() => ref.current?.swiper.slideNext()}
      >
        {nextIcon}
      </button>
    </div>
  );
}
