import React, { useState, useEffect, useRef, memo } from "react";

const TimeGrid = memo(function TimeGrid({
  onClose,
  onSelectTime,
  position,
  minTime,
  selectedStartTime,
  startDate,
  endDate,
}) {
  const [timeSlots, setTimeSlots] = useState([]);
  const gridRef = useRef(null);

  useEffect(() => {
    const slots = [];
    let currentTime = new Date();
    currentTime.setHours(0, 0, 0, 0);

    for (let i = 0; i < 48; i++) {
      slots.push(new Date(currentTime.getTime() + i * 30 * 60 * 1000));
    }
    setTimeSlots(slots);

    const handleClickOutside = (event) => {
      if (gridRef.current && !gridRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    if (!gridRef.current || timeSlots.length === 0) return;

    const currentTime = new Date();
    const currentTotalMinutes =
      currentTime.getHours() * 60 + currentTime.getMinutes();

    const nearestIndex = timeSlots.findIndex((time) => {
      const timeTotalMinutes = time.getHours() * 60 + time.getMinutes();
      return timeTotalMinutes >= currentTotalMinutes;
    });

    if (nearestIndex !== -1) {
      const itemHeight = 35;
      gridRef.current.scrollTop = nearestIndex * itemHeight;
    }
  }, [timeSlots]);

  const isDisabled = (time) => {
    if (!time) return true;

    const currentTime = new Date();
    const currentHours = currentTime.getHours();
    const currentMinutes = currentTime.getMinutes();
    const timeHours = time.getHours();
    const timeMinutes = time.getMinutes();
    const currentTotalMinutes = currentHours * 60 + currentMinutes;
    const timeTotalMinutes = timeHours * 60 + timeMinutes;

    const formatDate = (date) => {
      const d = new Date(date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };

    const formattedStartDate = formatDate(startDate);
    const formattedEndDate = formatDate(endDate);
    const formattedCurrentDate = formatDate(new Date());

    if (formattedEndDate > formattedStartDate) {
      return false;
    }

    if (
      formattedCurrentDate === formattedStartDate &&
      formattedEndDate === formattedStartDate
    ) {
      if (timeTotalMinutes < currentTotalMinutes) {
        return true;
      }
    }


    if (selectedStartTime) {
      const [startHours, startMinutes] = selectedStartTime
        .split(":")
        .map(Number);
      const startTotalMinutes = startHours * 60 + startMinutes;

      if (timeTotalMinutes <= startTotalMinutes) {
        return true;
      }
    }

    return false;
  };

  const handleTimeClick = (time) => {
    if (!isDisabled(time)) {
      onSelectTime(time);
      onClose();
    }
  };

  return (
    <div
      ref={gridRef}
      className="absolute bg-white w-36 shadow-lg rounded-lg p-4 z-50 max-h-60 overflow-y-scroll"
      style={{
        top: position?.top || "0px",
        left: position?.left || "0px",
      }}
    >
      {timeSlots.map((time, index) => {
        const formattedTime = time
          .toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "numeric",
            hour12: true,
          })
          .toLowerCase();

        return (
          <button
            key={index}
            onClick={() => handleTimeClick(time)}
            className={`w-full text-left text-sm px-4 py-2 ${
              isDisabled(time)
                ? "text-gray-400 cursor-not-allowed"
                : "hover:bg-gray-100"
            }`}
            disabled={isDisabled(time)}
          >
            {formattedTime}
          </button>
        );
      })}
    </div>
  );
});

export default TimeGrid;
