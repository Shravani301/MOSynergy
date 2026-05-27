import React, { useEffect, useState, useCallback } from "react";
import Card from "../CustomCard/Card";
import EventCalendarSideView from "./EventCalendarSideView";
import WeekEventsCard from "./WeekEventsCard";
import EventsCalendarDayView from "./EventsCalendarDayView";
import EventCalendarWeekView from "./EventCalendarWeekView";
import { isValidUrl } from "../../../utils/StringConvertor";

const EventsCalendarView = ({
  view,
  events,
  handleClickEventsCard,
  selectedDate,
}) => {
  const [showMore, setShowMore] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [sideview, setSideview] = useState(true);

  const timeSlots = Array.from({ length: 48 }, (_, index) => {
    const hour =
      Math.floor(index / 2) % 12 === 0 ? 12 : Math.floor(index / 2) % 12;
    const minute = index % 2 === 0 ? "00" : "30";
    const period = index < 24 ? "am" : "pm";
    return `${hour}:${minute} ${period}`;
  });

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (view === "day") newDate.setDate(newDate.getDate() + 1);
    else newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const handlePrevious = () => {
    const newDate = new Date(currentDate);
    if (view === "day") newDate.setDate(newDate.getDate() - 1);
    else newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const getWeekDays = () => {
    const days = [];
    const startOfWeek = new Date(currentDate);
    const dayOffset = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - dayOffset);

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const renderEvents = (day, slotIndex) => {
    const startHour = Math.floor(slotIndex / 2);
    const startMinute = slotIndex % 2 === 0 ? 0 : 30;
    const slotStart = new Date(day);
    slotStart.setHours(startHour, startMinute, 0, 0);

    const slotEnd = new Date(slotStart);
    slotEnd.setMinutes(slotStart.getMinutes() + 30);

    const eventsAtTime =
      events &&
      events.filter(
        (event) =>
          event.ifAllDay === false &&
          new Date(event.start) >= slotStart &&
          new Date(event.start) < slotEnd
      );

    return (
      <>
        {eventsAtTime &&
          eventsAtTime.map((event, index) =>
            view === "week" ? (
              <WeekEventsCard
                key={event.id || `${slotIndex}-${index}`}
                handleClickEventsCard={() => handleClickEventsCard(event)}
                description={event.description}
                title={event.title}
                eventType={event.eventType}
                status={event.status ? "Cancelled" : ""}
                categoryColor={event.colourTag}
              />
            ) : (
              <div
                className="flex flex-wrap p-4 mb-2"
                key={event.id || `${slotIndex}-${index}`}
                onClick={() => handleClickEventsCard(event)}
              >
                <Card
                  heading={event.title}
                  {...(event.location && { location: event.location })}
                  link={
                    isValidUrl(event.meetingLink) && !event.status
                      ? event.meetingLink
                      : null
                  }
                  width={350}
                  timing={{ start: event.start, end: event.end }}
                  buttons={[
                    ...(isValidUrl(event.meetingLink) && event.status === false
                      ? [
                          {
                            text: "Join Now",
                            bgColor: "bg-primary-moSblue",
                            textColor: "text-white",
                            handleClick: () => {
                              const meetingLink = event.meetingLink;
                              window.open(meetingLink, "_blank");
                            },
                          },
                        ]
                      : []),
                    {
                      text: "Detail",
                      bgColor: "bg-white",
                      textColor: "text-black",
                      borderColor: "#145FF4",
                      handleClick: () => handleClickEventsCard(event),
                    },
                  ]}
                  eventType={event.eventType}
                  priority={event.priority}
                  categoryColor={event.colourTag}
                  status={event.status ? "Cancelled" : ""}
                  attendeesArray={event.attendees}
                  location={event.location}
                  attendeeCount={event.attendeeCount}
                  viewType={"daily"}
                />
              </div>
            )
          )}
      </>
    );
  };

  const filterCurrentDateEvents = useCallback(() => {
    if (!events || !Array.isArray(events)) return [];
    const currentDate = new Date().toISOString().split("T")[0];
    return events.filter((event) => {
      if (event.start) {
        const eventDate = event.start.split("T")[0];
        return eventDate === currentDate;
      }
      return false;
    });
  }, [events]);

  const handleClickClose = () => {
    setSideview(false);
  };

  useEffect(() => {
    if (selectedDate) {
      setCurrentDate(selectedDate);
      setSideview(true);
    }
  }, [selectedDate]);

  return (
    <div className="w-full mx-auto bg-primary-moSlightGrey">
      {view === "day" && sideview && (
        <EventCalendarSideView
          handleClickClose={handleClickClose}
          events={events}
          handleClickEventsCard={handleClickEventsCard}
          selectedDate={selectedDate}
        />
      )}
      <div className={`flex bg-primary-moSlightGrey`}>
        <EventCalendarWeekView
          getWeekDays={getWeekDays}
          renderEvents={renderEvents}
          filterCurrentDateEvents={filterCurrentDateEvents}
          allCurrentDateEvents={events}
          view={view}
          showMore={showMore}
          setShowMore={setShowMore}
          handlePrevious={handlePrevious}
          handleNext={handleNext}
          handleClickEventsCard={handleClickEventsCard}
          timeSlots={timeSlots}
          events={events}
          selectedDate={selectedDate}
        />
        <EventsCalendarDayView
          renderEvents={renderEvents}
          timeSlots={timeSlots}
          view={view}
          currentDate={currentDate}
          sideview={sideview}
        />
      </div>
    </div>
  );
};

export default EventsCalendarView;
