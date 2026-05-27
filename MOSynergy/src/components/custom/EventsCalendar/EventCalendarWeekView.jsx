import React, { useEffect, useRef, useState } from "react";
import { ICONS } from "../../../constants/icons";
import { isValidUrl } from "../../../utils/StringConvertor";
import ShowMoreEvents from "./ShowMoreEvents";

const EventCalendarWeekView = ({
  selectedDate,
  renderEvents,
  filterCurrentDateEvents,
  allCurrentDateEvents,
  view,
  showMore,
  timeSlots,
  events,
  handleClickEventsCard,
  setShowMore,
}) => {
  const [weekOffset, setWeekOffset] = useState(0);
  const [showMoreForDay, setShowMoreForDay] = useState(null);
  const currentDay = new Date().toLocaleString("en-us", { weekday: "long" });

  const showMoreRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showMoreRef.current && !showMoreRef.current.contains(event.target)) {
        setShowMore(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setShowMore]);

  useEffect(() => {
    setWeekOffset(0);
  }, [selectedDate, view]);

  const getWeekDaysFromSelectedDate = () => {
    const baseDate = new Date(selectedDate);
    baseDate.setDate(baseDate.getDate() + weekOffset * 7);
    const dayOfWeek = baseDate.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    return [...Array(7)].map((_, i) => {
      const day = new Date(baseDate);
      day.setDate(baseDate.getDate() + mondayOffset + i);
      return day;
    });
  };

  const weekDays = getWeekDaysFromSelectedDate();

  const allDayEvents = (allCurrentDateEvents, day) => {
    return (allCurrentDateEvents || [])
      .filter((event) => {
        const eventStartDate = new Date(event.start);
        const eventEndDate = new Date(event.end);
        const filterDate = new Date(day);
        eventStartDate.setHours(0, 0, 0, 0);
        eventEndDate.setHours(23, 59, 59, 999);
        filterDate.setHours(0, 0, 0, 0);

        return (
          event.ifAllDay &&
          filterDate >= eventStartDate &&
          filterDate <= eventEndDate
        );
      })
      .sort((a, b) => new Date(a.start) - new Date(b.start));
  };

  return (
    <>
      {view === "week" && (
        <table className="table-auto border-collapse w-full text-sm">
          <thead className="bg-white text-[#666666] sticky top-0 z-10 shadow-md">
            <tr>
              <th className="w-[6%] h-24 m-4">
                <div className="flex w-full justify-between items-center p-2">
                  <ICONS.CALENDARLEFT
                    onClick={() => setWeekOffset((prev) => prev - 1)}
                    className="cursor-pointer w-6 h-3"
                  />
                  <span className="text-xs">
                    {(() => {
                      const startMonth = new Intl.DateTimeFormat("en-US", {
                        month: "short",
                      }).format(weekDays[0]);
                      const endMonth = new Intl.DateTimeFormat("en-US", {
                        month: "short",
                      }).format(weekDays[weekDays.length - 1]);
                      return startMonth === endMonth
                        ? startMonth
                        : `${startMonth} - ${endMonth}`;
                    })()}
                  </span>
                  <ICONS.CALENDARIGHT
                    onClick={() => setWeekOffset((prev) => prev + 1)}
                    className="cursor-pointer w-6 h-3"
                  />
                </div>
              </th>
              {weekDays.map((day, index) => {
                const dayEvents = filterCurrentDateEvents(events).filter(
                  (event) =>
                    new Date(event.start).toDateString() === day.toDateString()
                );

                return (
                  <th
                    key={index}
                    className={`border relative border-gray-300 
                        ${dayEvents.length > 0 ? "w-[28%]" : "w-[5vw]"}`}
                  >
                    <span
                      className={`font-md text-md ${
                        day.toDateString() === new Date().toDateString()
                          ? "text-black font-bold"
                          : ""
                      }`}
                    >
                      {new Intl.DateTimeFormat("en-US", {
                        weekday: "long",
                      }).format(day)}
                    </span>
                    <span
                      className={`ml-2 font-md text-md ${
                        day.toDateString() === new Date().toDateString()
                          ? "text-black font-bold"
                          : ""
                      }`}
                    >
                      {day.getDate()}
                    </span>

                    {dayEvents.length > 0 && (
                      <div className="w-full">
                        <div className="absolute bottom-1 w-full flex justify-start items-end left-0">
                          <div className="flex text-black font-bold w-[70%] rounded-lg ml-[2%]">
                            {allDayEvents(allCurrentDateEvents, day)
                              .slice(0, 1)
                              .map((item) => (
                              <span
                                key={item.id}
                                onClick={() => handleClickEventsCard(item)}
                                className="cursor-pointer text-xs w-[90%] overflow-hidden text-ellipsis whitespace-nowrap rounded-lg ml-[2%] border border-[#DDDDDD] bg-white shadow p-1"
                              >
                                {item.title}
                              </span>
                            ))}
                          </div>
                          {allDayEvents(allCurrentDateEvents, day).length > 1 && (
                            <div
                              className="flex w-fit rounded-lg ml-[2%] border border-[#DDDDDD] bg-white shadow p-1 cursor-pointer"
                              onClick={() => {
                                setShowMoreForDay(day);
                                setShowMore(true);
                              }}
                            >
                              <span className="text-xs text-black font-bold">
                                +
                                {allDayEvents(allCurrentDateEvents, day)
                                  .length - 1}{" "}
                                More
                              </span>
                            </div>
                          )}
                        </div>
                        {showMore &&
                          showMoreForDay?.toDateString() ===
                            day.toDateString() && (
                            <div
                              ref={showMoreRef}
                              className={`absolute top-[67%] mt-9 bg-white shadow-lg p-4 w-fit rounded-lg h-fit ${currentDay === "Monday" ? "left-[0%]" : "right-[0%]"}`}
                            >
                              <div className="text-black w-full font-lato text-l font-bold leading-[32px] tracking-normal p-2 flex justify-between sticky top-[-5%] z-10 bg-white">
                                All day events ({allDayEvents(allCurrentDateEvents, day).length})
                                <button
                                  onClick={() => setShowMore(false)}
                                  className="text-gray-500 hover:text-black focus:outline-none text-2xl"
                                >
                                  ×
                                </button>
                              </div>
                              <ShowMoreEvents
                                showMore={showMore}
                                allCurrentDateEvents={allDayEvents(allCurrentDateEvents, day)}
                                handleClickEventsCard={handleClickEventsCard}
                                isValidUrl={isValidUrl}
                              />
                            </div>
                          )}
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((time, rowIndex) => (
              <tr className="h-16" key={rowIndex}>
                <td className="relative w-[96%]  flex items-center justify-center p-3 text-black-600">
                  <span className="absolute top-0">{time}</span>
                </td>
                {weekDays.map((day, colIndex) => (
                  <td
                    key={colIndex}
                    className={`border border-gray-300 p-2 relative w-[5vw]  ${
                      new Date().toDateString() === day.toDateString()
                        ? "bg-primary-moLavender"
                        : ""
                    }`}
                  >
                    <div className="flex flex-wrap justify-start min-w-[10vw] max-w-[100%]">
                      {renderEvents(day, rowIndex)}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
};

export default EventCalendarWeekView;
