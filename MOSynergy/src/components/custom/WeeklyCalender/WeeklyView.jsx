import React, { useState } from "react";
import {
  generateTimeSlots,
  getStartOfWeek,
  getWeekDays,
} from "../../../utils/DateAndTime";
import CustomButton from "../CustomButton";
import { ICONS } from "../../../constants/icons";

const WeeklyCalendar = () => {
  const [currentWeekStart, setCurrentWeekStart] = useState(getStartOfWeek());

  const timeSlots = generateTimeSlots(7, 7);

  const changeWeek = (direction) => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(currentWeekStart.getDate() + direction * 7);
    setCurrentWeekStart(newStart);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-grow bg-white shadow-lg overflow-auto">
        <div className="grid grid-cols-8 text-center border-b">
          <div className="py-4 border-r flex justify-around max-w-28">
            <CustomButton
              btnWidth="w-6"
              btnHeight="h-6"
              bgClr="bg-white"
              icon={ICONS.CALENDARLEFT}
              handleClick={() => changeWeek(-1)}
            />
            <CustomButton
              btnWidth="w-6"
              btnHeight="h-6"
              bgClr="bg-white"
              icon={ICONS.CALENDARIGHT}
              handleClick={() => changeWeek(1)}
            />
          </div>
          {getWeekDays(currentWeekStart).map(({ day, date }, idx) => (
            <div
              key={idx}
              className="py-4 text-base font-normal text-primary-moSgrey border-r"
            >
              {day} {date}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-8">
          <div className="text-base text-center max-w-28 font-normal">
            {timeSlots.map((slot, idx) => (
              <div key={idx} className="py-4 border-r">
                {slot}
              </div>
            ))}
          </div>
          {getWeekDays(currentWeekStart).map((_, idx) => (
            <div
              key={idx}
              className="py-4 text-base font-normal text-primary-moSgrey border-r border-b"
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeeklyCalendar;
