import React from "react";
import Card from "../CustomCard/Card";

const ShowMoreEvents = ({
  showMore,
  allCurrentDateEvents,
  handleClickEventsCard,
  isValidUrl,
}) => {
  return (
    <div
      className="overflow-y-auto scrollbar-thin scrollbar-thumb-thin 
    scrollbar-track-gray-100 w-full h-[35vh]"
    >
      {showMore && showMore
        ? allCurrentDateEvents.map((item) => {
            return (
              <div
                key={item.id}
                className="p-1 cursor-pointer mt-2 px-2"
                onClick={() => handleClickEventsCard(item)}
              >
                <Card
                  heading={item.title}
                  {...(item.location && { location: item.location })}
                  link={
                    isValidUrl(item.meetingLink) && !item.status
                      ? item.meetingLink
                      : null
                  }
                  width={350}
                  timing={{ start: item.start, end: item.end }}
                  buttons={[
                    ...(isValidUrl(item.meetingLink) && item.status === false
                      ? [
                          {
                            text: "Join Now",
                            bgColor: "bg-primary-moSblue",
                            textColor: "text-white",
                            handleClick: () => {
                              const meetingLink = item.meetingLink;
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
                      handleClick: () => handleClickEventsCard(item),
                    },
                  ]}
                  eventType={item.eventType}
                  priority={item.priority}
                  categoryColor={item.colourTag}
                  status={item.status ? "Cancelled" : ""}
                  attendeesArray={item.attendees}
                  location={item.location}
                  attendeeCount={item.attendeeCount}
                />
              </div>
            );
          })
        : null}
    </div>
  );
};

export default ShowMoreEvents;
