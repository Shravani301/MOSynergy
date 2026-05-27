import React, { useEffect, useRef } from "react";

const CalendarDays = ({ dates, selectedDate, handleDateClick }) => {
  const dateRefs = useRef([]);
  const today = new Date().toDateString();

  useEffect(() => {
    const selectedDateIndex = dates.findIndex(
      (date) => date.toDateString() === selectedDate?.toDateString()
    );

    if (selectedDateIndex !== -1 && dateRefs.current[selectedDateIndex]) {
      dateRefs.current[selectedDateIndex].scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [dates, selectedDate]);

  return (
    <div
      className="flex overflow-x-auto space-x-2 p-2 scrollbar-thin scrollbar-thumb-gray-400 
    scrollbar-track-gray-200"
    >
      {dates.map((date, index) => {
        const isSelected = selectedDate?.toDateString() === date.toDateString();
        const isToday = date.toDateString() === today;

        return (
          <div
            key={index}
            ref={(el) => (dateRefs.current[index] = el)}
            className={`flex flex-col items-center justify-center w-fit p-2 cursor-pointer  rounded-md
              ${
                isSelected
                  ? "bg-black text-white"
                  : isToday
                    ? "bg-primary-moSPurpleverylight text-black"
                    : "text-primary-moSBlack"
              }
            `}
            onClick={() => handleDateClick(date)}
          >
            <div
              className={`text-xs text-primary-moSgrey  mb-2 ${isSelected ? "bg-black text-white" : ""}`}
            >
              {date.toLocaleDateString("en-US", { weekday: "short" })}
            </div>
            <div className="text-sm md:text-xs font-semibold">
              {date.getDate()}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CalendarDays;
