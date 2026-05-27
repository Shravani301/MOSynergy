import React, { useState } from "react";
import { ICONS } from "../../../constants/icons";
import Card from "../CustomCard/Card";
import { isValidUrl } from "../../../utils/StringConvertor";

const AlldayMobileView = ({ events, handleClickEventsCard, selectedDate }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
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

  const handleNext = () => {
    if (currentIndex < selectedEvents.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  return selectedEvents?.length > 0 ? (
    <div className="bg-primary-moSpurple/10 p-6">
      <div className="flex items-center justify-between">
        <p className="font-bold">
          All day events ({currentIndex + 1}/{selectedEvents.length})
        </p>
        <p className="flex gap-10">
          <ICONS.CALENDARLEFT
            onClick={handlePrevious}
            className={`cursor-pointer ${
              currentIndex === 0 ? "opacity-50 cursor-not-allowed" : ""
            }`}
          />
          <ICONS.CALENDARIGHT
            onClick={handleNext}
            className={`cursor-pointer ${
              currentIndex === selectedEvents.length - 1
                ? "opacity-50 cursor-not-allowed"
                : ""
            }`}
          />
        </p>
      </div>

      <div
        className="mb-2 mt-4 ml-2 flex justify-center items-center"
        onClick={() =>
          selectedEvents?.[currentIndex] &&
          handleClickEventsCard(selectedEvents[currentIndex])
        }
      >
        <Card
          heading={selectedEvents?.[currentIndex]?.title}
          {...(selectedEvents?.[currentIndex]?.location && {
            location: selectedEvents?.[currentIndex]?.location,
          })}
          link={
            isValidUrl(selectedEvents?.[currentIndex]?.meetingLink) &&
            !selectedEvents?.[currentIndex]?.status
              ? selectedEvents?.[currentIndex]?.meetingLink
              : null
          }
          timing={{
            start: selectedEvents?.[currentIndex]?.start,
            end: selectedEvents?.[currentIndex]?.end,
          }}
          buttons={[
            ...(isValidUrl(selectedEvents?.[currentIndex]?.meetingLink) &&
            selectedEvents?.[currentIndex]?.status === false
              ? [
                  {
                    text: "Join Now",
                    bgColor: "bg-primary-moSblue",
                    textColor: "text-white",
                    handleClick: () => {
                      const meetingLink =
                        selectedEvents?.[currentIndex]?.meetingLink;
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
              handleClick: () =>
                handleClickEventsCard(selectedEvents[currentIndex]),
            },
          ]}
          eventType={selectedEvents?.[currentIndex]?.eventType}
          priority={selectedEvents?.[currentIndex]?.priority}
          categoryColor={selectedEvents?.[currentIndex]?.colourTag}
          attendeesArray={selectedEvents?.[currentIndex]?.attendees}
          status={selectedEvents?.[currentIndex]?.status ? "Cancelled" : ""}
          location={selectedEvents?.[currentIndex]?.location}
          attendeeCount={selectedEvents?.[currentIndex]?.attendeeCount}
          isAllDayEvent={true}
        />
      </div>
    </div>
  ) : null;
};

export default AlldayMobileView;
