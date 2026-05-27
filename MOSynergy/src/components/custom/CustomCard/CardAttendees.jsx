import React from "react";
import { getInitials } from "../../../utils/StringConvertor";

const CardAttendees = ({ attendees, attendeeCount }) => {
  if (!attendees || attendees.length === 0) return null;

  const displayedAttendees = attendees.slice(0, 2);

  const isValidBase64Image = (imageLink) =>
    imageLink && imageLink.startsWith("data:image") && imageLink.length > 100;

  return (
    <div className="flex items-center">
      {displayedAttendees.map((attendee, index) => (
        <div
          key={index}
          className="relative w-[40px] h-[40px] rounded-full border-2 border-white 
                     overflow-hidden flex items-center justify-center bg-gray-200 
                     text-black font-bold text-[15px]"
          style={{
            marginLeft: index === 0 ? 0 : "-10px",
          }}
        >
          {!attendee?.imageLink || !isValidBase64Image(attendee?.imageLink) ? (
            <span>{getInitials(attendee)}</span>
          ) : (
            <img
              src={attendee.imageLink}
              alt={attendee}
              className="w-full h-full object-cover rounded-full"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "";
                e.target.alt = getInitials(attendee);
              }}
            />
          )}
        </div>
      ))}

      {attendeeCount > 2 && (
        <div
          className="relative w-[40px] h-[40px] rounded-full border-2 border-white 
                     flex items-center justify-center bg-gray-300 text-black 
                     font-bold text-[15px]"
          style={{
            marginLeft: "-10px",
          }}
        >
          +{attendeeCount - 2}
        </div>
      )}
    </div>
  );
};

export default CardAttendees;
