import React, { useLayoutEffect, useState } from "react";
import Card from "../CustomCard/Card";
import { ICONS } from "../../../constants/icons";
import { isValidUrl } from "../../../utils/StringConvertor";

const EventCalendarSideView = ({
  events,
  handleClickEventsCard,
  selectedDate,
  handleClickClose,
}) => {
  const [isVisible, setIsVisible] = useState(window.innerWidth >= 1280);

  useLayoutEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsVisible(width >= 1280);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const selectedEvents =
    events &&
    events
      .filter((event) => {
        const eventStartDate = new Date(event.start);
        const eventEndDate = new Date(event.end);
        const filterDate = new Date(selectedDate);

        eventStartDate.setHours(0, 0, 0, 0);
        eventEndDate.setHours(23, 59, 59, 999);
        filterDate.setHours(0, 0, 0, 0);

        return (
          filterDate >= eventStartDate &&
          filterDate <= eventEndDate &&
          event.ifAllDay
        );
      })
      .sort((a, b) => new Date(a.start) - new Date(b.start));

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={`fixed h-[85vh] bg-white shadow-lg flex-wrap z-10 p-2 transition-all 
        ease-in-out duration-500 ${isVisible ? "right-0" : "right-[-40%] "}`}
      style={{
        width: "max-content",
        minWidth: "380px",
        maxWidth: "650px",
      }}
    >
      <div className="flex items-center justify-between p-2 w-full h-[10%]">
        <span className="text-black font-lato text-2xl font-bold leading-[32px]">
          {`All day events${
            selectedEvents.length > 0 ? ` (${selectedEvents.length})` : ""
          }`}
        </span>
        <ICONS.CLOSE onClick={handleClickClose} className="cursor-pointer" />
      </div>
      <div
        className="flex items-start justify-start w-[98%] h-[90%] 
      pb-60 overflow-y-auto"
      >
        <div className="flex flex-col items-start justify-start">
          {selectedEvents.length > 0 ? (
            selectedEvents.map((event, index) => (
              <div
                key={index}
                className="ml-4 mb-2"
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
                  attendeesArray={event.attendees}
                  status={event.status ? "Cancelled" : ""}
                  location={event.location}
                  attendeeCount={event.attendeeCount}
                />
              </div>
            ))
          ) : (
            <span>No events on this date</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventCalendarSideView;
