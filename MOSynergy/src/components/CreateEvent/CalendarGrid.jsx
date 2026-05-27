import React, { useState } from "react";

export default function CalendarGrid({
  onClose,
  onSelectDate,
  position,
  selectedDates = [],
  isDateInRange,
}) {
  const [temporaryDate, setTemporaryDate] = useState(
    selectedDates[0] || new Date()
  );

  const handleDateClick = (date) => {
    const selectedDate = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    );
    setTemporaryDate(selectedDate);
  };

  const renderDays = () => {
    const days = [];
    const firstDayOfMonth = new Date(
      temporaryDate.getUTCFullYear(),
      temporaryDate.getUTCMonth(),
      1
    );
    const lastDayOfMonth = new Date(
      temporaryDate.getUTCFullYear(),
      temporaryDate.getUTCMonth() + 1,
      0
    );
    const startDay = firstDayOfMonth.getDay();
    const totalDays = lastDayOfMonth.getDate();

    const currentDate = new Date();

    const startDate = selectedDates.length > 0 ? selectedDates[0] : null;
    const endDate = selectedDates.length > 1 ? selectedDates[1] : null;

    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="w-10 h-10"></div>);
    }

    for (let day = 1; day <= totalDays; day++) {
      const currentDay = new Date(
        temporaryDate.getUTCFullYear(),
        temporaryDate.getUTCMonth(),
        day
      );

      const isDisabled =
        (selectedDates.length === 0 &&
          currentDay < new Date(currentDate.toDateString())) ||
        (startDate && currentDay < new Date(startDate.toDateString())) ||
        (startDate && endDate && currentDay > new Date(endDate.toDateString()));

      const isInRange = isDateInRange && isDateInRange(currentDay);
      const isTemporarySelected =
        temporaryDate &&
        currentDay.toDateString() === temporaryDate.toDateString();

      days.push(
        <button
          key={day}
          onClick={() => !isDisabled && handleDateClick(currentDay)}
          className={`w-8 h-8 flex items-center justify-center rounded-full ${
            isTemporarySelected
              ? "bg-black text-white"
              : isDisabled
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : isInRange
                  ? "bg-gray-300"
                  : "hover:bg-gray-400"
          }`}
          disabled={isDisabled}
        >
          {day}
        </button>
      );
    }

    return days;
  };

  const changeMonth = (increment) => {
    setTemporaryDate(
      new Date(
        Date.UTC(
          temporaryDate.getUTCFullYear(),
          temporaryDate.getUTCMonth() + increment,
          1
        )
      )
    );
  };

  const handleDone = () => {
    onSelectDate(new Date(temporaryDate));
    onClose();
  };

  return (
    <div
      className="absolute w-72 bg-white shadow-lg rounded-lg p-4 z-50"
      style={{
        top: position?.top || "0px",
        left: position?.left || "0px",
      }}
    >
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => changeMonth(-1)}>&lt;</button>
        <span className="text-lg font-bold">
          {temporaryDate.toLocaleDateString("default", {
            month: "long",
            year: "numeric",
          })}
        </span>
        <button onClick={() => changeMonth(1)}>&gt;</button>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center mb-4">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => (
          <div key={index} className="text-sm font-bold">
            {day}
          </div>
        ))}
        {renderDays()}
      </div>
      <div className="flex justify-between mt-4">
        <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md">
          Cancel
        </button>
        <button
          onClick={handleDone}
          className="px-4 py-2 bg-black text-white rounded-md"
        >
          Done
        </button>
      </div>
    </div>
  );
}
