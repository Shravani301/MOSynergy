import React from "react";
import CalendarDay from "./CalendarDay";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CalendarGrid = ({
  currentDate,
  getMonthDays,
  handleDateSelect,
  selectedDate,
}) => {
  return (
    <div className="ml-[-5%] bg-white">
      <div className="flex ml-[0vw] text-center font-semibold text-black ">
        {days.map((day, index) => (
          <div className="w-[15.5%] ml-[0.5vw]" key={index}>
            <span className="text-[1vw]">{day}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mt-[5%]">
        {getMonthDays().map((day, index) => (
          <CalendarDay
            key={index}
            day={day}
            currentDate={currentDate}
            handleDateSelect={handleDateSelect}
            selectedDate={selectedDate}
          />
        ))}
      </div>
    </div>
  );
};

export default CalendarGrid;
