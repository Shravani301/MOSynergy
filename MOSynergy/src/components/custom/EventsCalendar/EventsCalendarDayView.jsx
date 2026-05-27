import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";

const EventsCalendarDayView = ({
  view,
  timeSlots,
  renderEvents,
  currentDate,
  sideview,
}) => {
  const currentSlotRef = useRef(null);
  const eventSlotRef = useRef(null);
  const [pageLoaded, setPageLoaded] = useState(false);
  const eventCreationtime = useSelector((state) => state.eventCreation);

  useEffect(() => {
    const handleLoad = () => {
      setPageLoaded(true);
    };
    if (document.readyState === "complete") {
      handleLoad();
    } else {
      window.addEventListener("load", handleLoad);
    }
    return () => {
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  useEffect(() => {
    if (pageLoaded) {
      if (eventSlotRef.current) {
        eventSlotRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      } else if (currentSlotRef.current) {
        currentSlotRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }, [pageLoaded, eventCreationtime]);

  const getCurrentHourIndex = () => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();
    return currentHour * 2 + (currentMinutes >= 30 ? 1 : 0);
  };

  const getEventHourIndex = () => {
    if (!eventCreationtime?.eventCreationTime) return null;
    const eventTime = new Date(eventCreationtime.eventCreationTime);
    const eventHour = eventTime.getHours();
    const eventMinutes = eventTime.getMinutes();
    return eventHour * 2 + (eventMinutes >= 30 ? 1 : 0);
  };

  const currentHourIndex = getCurrentHourIndex();
  const eventHourIndex = getEventHourIndex();

  return (
    <>
      {view === "day" && (
        <div className="relative pt-6 w-full">
          {timeSlots.map((time, rowIndex) => (
            <div
              key={`${time}-${rowIndex}-${Math.random()}`}
              ref={
                rowIndex === eventHourIndex
                  ? eventSlotRef
                  : rowIndex === currentHourIndex
                    ? currentSlotRef
                    : null
              }
              className={`relative flex border-b border-primary-mogrey min-h-16 max-h-fit py-1 ${
                rowIndex === 0 ? "border-t" : ""
              }`}
            >
              <span
                className="absolute p-2 mr-4 top-[-26px] w-fit flex items-center 
              justify-center h-fit bg-primary-moSlightGrey"
              >
                {time}
              </span>
              <div
                className={`flex flex-wrap ${sideview === false ? "w-[100%]" : "w-[74.5%]"}`}
              >
                {renderEvents(currentDate, rowIndex)}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default EventsCalendarDayView;
