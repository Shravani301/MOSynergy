import React from "react";
import { FaRegClock } from "react-icons/fa";
import { GoDeviceCameraVideo } from "react-icons/go";
import Label from "../CustomLabel/Label";
// import { BsThreeDotsVertical } from "react-icons/bs";
import TagsClrPicker from "../TagsClrPicker/TagsClrPicker";
import CustomButton from "../CustomButton";
import CardAttendees from "./CardAttendees";
import { ICONS } from "../../../constants/icons";
import { getEventTypeLabel, getPriorityColors } from "../../../utils/Colors";

const Card = ({
  heading = "Business meet with Zomato Founder Deepindar Goyal",
  timing,
  link = "teams.microsoft.com",
  status,
  buttons = [],
  attendees,
  handlePopupOpen,
  eventType,
  priority,
  categoryColor,
  attendeesArray,
  location,
  attendeeCount,
  viewType,
  isAllDayEvent,
}) => {
  const hasUserDetails = attendees && typeof attendees === "object";
  const priorityColors = getPriorityColors(categoryColor);
  const eventTypeLabel = getEventTypeLabel(eventType);

  const finalBorderColor =
    status === "Cancelled" ? "border-primary-moSgrey" : priorityColors.border;
  const finalBackground =
    status === "Cancelled" ? "bg-primary-mogrey" : priorityColors.background;

  const handleButtonClick = (buttonAction) => {
    if (buttonAction) {
      buttonAction();
    } else if (handlePopupOpen) {
      handlePopupOpen();
    }
  };
  const formatTiming = (timing, viewType) => {
    const start = new Date(timing.start);
    const end = new Date(timing.end);

    const formatTime = (date) => {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    };

    const formatDateRange = (start, end) => {
      const startDate = start.getDate();
      const endDate = end.getDate();
      const startTimeIsMidnight =
        start.getHours() === 0 && start.getMinutes() === 0;
      const endTimeIsMidnight = end.getHours() === 0 && end.getMinutes() === 0;
      if (
        startTimeIsMidnight &&
        endTimeIsMidnight &&
        endDate === startDate + 1
      ) {
        return `${startDate} ${start.toLocaleDateString("en-GB", { month: "short" })}, ${start.getFullYear()}`;
      }
      return `${startDate}-${endDate} ${end.toLocaleDateString("en-GB", { month: "short" })}, ${end.getFullYear()}`;
    };
    if (viewType === "daily") {
      return `${formatTime(start)} - ${formatTime(end)}`;
    }
    return formatDateRange(start, end);
  };

  // const onThreeDotsClick = (clickAction) => {
  //   if (clickAction) {
  //     clickAction();
  //   } else if (infoAction) {
  //     infoAction();
  //   }
  // };

  return (
    <div
      className={`shadow-sm p-4 flex flex-col justify-between border relative
      ${finalBorderColor} ${finalBackground || "bg-white"}
      w-[10rem] min-w-[19rem] min-h-[12rem] mx-auto ml-1`}
      style={{ borderRadius: "12px" }}
    >
      <div className="flex justify-between items-center">
        <div className="w-[80%] text-left ">
          <h2
            className={`text-md font-bold font-lato text-black ${
              status === "Cancelled" ? "line-through" : ""
            }
                overflow-hidden text-ellipsis line-clamp-2`}
            style={{ maxWidth: "100%" }}
          >
            {heading}
          </h2>
        </div>

        <div className="flex justify-between items-center mb-5">
          {!hasUserDetails && (
            <div className="flex items-center font-lato space-x-2">
              {status !== "Cancelled" ? (
                <TagsClrPicker
                  outerColor={priorityColors.outerColor}
                  innerColor={priorityColors.innerColor}
                  priority={priority}
                />
              ) : null}

              <div
                className="text-gray-600 cursor-pointer"
                // onClick={onThreeDotsClick}
              >
                {/* <BsThreeDotsVertical /> */}
              </div>
            </div>
          )}
        </div>
      </div>

      {!hasUserDetails ? (
        <>
          <div>
            <div
              className={`flex items-center font-medium text-sm text-black w-full
                  `}
            >
              <div className="flex items-center gap-2">
                {isAllDayEvent ? (
                  <ICONS.CALENDAR className="w-4 h-4" />
                ) : (
                  <FaRegClock />
                )}

                <span
                  className={`${status === "Cancelled" ? "line-through" : ""}`}
                >
                  {formatTiming(timing, viewType)}
                </span>
              </div>
              <div className="flex ml-auto">
                <Label
                  textColor={
                    status === "Cancelled"
                      ? "text-black"
                      : eventTypeLabel.textColor
                  }
                  backgroundColor={
                    status === "Cancelled"
                      ? "bg-primary-moCardGrey"
                      : eventTypeLabel.bgColor
                  }
                  text={
                    status === "Cancelled" ? "Cancelled" : eventTypeLabel.text
                  }
                  borderRadius="rounded-md"
                />
              </div>
            </div>
            <div className="flex items-center mt-1 text-sm text-black">
              {link ? (
                <>
                  <GoDeviceCameraVideo className="mr-2" />
                  <div className="flex-1 min-w-0">
                    <p className="text-primary-moSblue truncate text-left cursor-pointer">
                      teams.microsoft.com
                    </p>
                  </div>
                </>
              ) : location ? (
                <>
                  <ICONS.LOCATION className="mr-2 w-4 h-4" />
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-black font-lato text-sm font-medium truncate text-left cursor-pointer ${status === "Cancelled" ? "line-through" : ""}`}
                    >
                      {location.length > 25
                        ? `${location.slice(0, 25)}...`
                        : location}
                    </p>
                  </div>
                </>
              ) : (
                <div className="mt-1 w-6" />
              )}
            </div>
          </div>
          <div className="flex justify-between items-center mt-0 gap-2">
            {buttons.map((button, index) => (
              <CustomButton
                key={index}
                handleClick={() => handleButtonClick(button.handleClick)}
                label={button.text}
                borderColor={button.borderColor}
                bgClr={button.bgColor}
                txtClr={button.textColor}
                btnWidth={buttons.length > 1 ? "w-1/2" : "w-full"}
              />
            ))}
            {attendeesArray?.length > 0 && (
              <div className="flex justify-end h-fit">
                <CardAttendees
                  attendees={attendeesArray}
                  attendeeCount={attendeeCount}
                />
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="mt-4">
            <p className="text-base font-semibold text-black">
              {attendees.name}{" "}
              <span className="text-xs font-lato font-medium text-black">
                {attendees.title} - {attendees.company}
              </span>
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default Card;
