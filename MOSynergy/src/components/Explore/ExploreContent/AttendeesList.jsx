import React, { useState, useRef } from "react";
import Label from "../../custom/CustomLabel/Label";
import { getInitials } from "../../../utils/StringConvertor";
import ProfileCardPopup from "../../UserInfo/ProfileCardPopup";

const AttendeesList = ({ data, userEmail }) => {
  const [selectedEmail, setSelectedEmail] = useState(null);
  const dropdownRef = useRef(null);

  const organizer = {
    name: data?.eventDetails?.organiserName,
    designation: data?.eventDetails?.organiserDesignation,
    email: data?.eventDetails?.organiserEmail,
  };
  const attendees = (data?.attendees || []).filter(
    (attendee) => !attendee.isOrganiser
  );
  const popupPosition = () => {
    if (!dropdownRef.current) return { top: "40px", left: window.innerWidth <= 1000 ? "0rem" : "-7rem" };
  
    const rect = dropdownRef.current.getBoundingClientRect();
    const popupWidth = 250; 
    const popupHeight = 180; 
    const viewWidth = window.innerWidth;
    const viewHeight = window.innerHeight;
  
    let position = {
      top: rect.top + window.scrollY + 30,
      left: window.innerWidth <= 768
        ? rect.left + window.scrollX 
        : rect.left + window.scrollX + rect.width - 160, 
    };
  
    
    if (position.left + popupWidth > viewWidth) {
      position.left = viewWidth - popupWidth - 20;
    }
  
    if (position.left < 0) {
      position.left = 10;
    }
  
    if (position.top + popupHeight > viewHeight) {
      position.top = rect.top + window.scrollY - popupHeight - 10;
    }

    if (position.top < 0) {
      position.top = 10;
    }
  
    return position;
  };
  
  // const getStatusText = (status) => {
  //   switch (status) {
  //     case "1":
  //       return "Accepted";
  //     case "2":
  //       return "Declined";
  //     // case "3":
  //     //   return "Pending";
  //     default:
  //       return "No Response";
  //   }
  // };

  // const getStatusStyle = (status) => {
  //   switch (status) {
  //     case "1":
  //       return "text-primary-moSDarkGreen text-[11px]";
  //     case "2":
  //       return "text-primary-moSred text-[11px]";
  //     // case "3":
  //     //   return "text-primary-moSorange text-[11px]";
  //     default:
  //       return "text-primary-moSgrey text-[11px]";
  //   }
  // };

  return (
    <div className="relative w-full max-w-full flex flex-col">
      <ul className="space-y-2">
        {organizer && (
          <React.Fragment key="organizer">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center">
                <div
                  className="bg-gray-700 text-white text-xs rounded-full w-8 h-8 flex items-center justify-center cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedEmail(organizer.email);
                  }}
                >
                  {organizer?.name && getInitials(organizer?.name)}
                </div>
                {selectedEmail === organizer.email && (
                  <ProfileCardPopup
                    emailToFormat={organizer.email}
                    onClose={() => setSelectedEmail(null)}
                    position={popupPosition()}
                    customStyles={{
                      width: "25rem",
                      maxWidth: "90vw",
                    }}
                  />
                )}
                <div className="flex flex-col ml-2">
                  <h3
                    className="text-sm font-lato font-bold text-black break-words"
                    style={{ maxWidth: "12rem" }}
                  >
                    {organizer?.name}
                  </h3>
                  <p className="text-xs font-lato font-medium text-primary-moStGrey">
                    {organizer?.designation}
                  </p>
                </div>
              </div>
              <Label
                textColor="text-primary-moSblue text-xs"
                backgroundColor="bg-primary-moSlightBlue"
                borderRadius="rounded-md"
                text={"Organiser"}
                customStyle={{
                  width: "8rem",
                  height: "4rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              />
            </div>
            <hr className="border-t border-gray-300" />
          </React.Fragment>
        )}

        {attendees.map((attendee, index) => (
          <React.Fragment key={attendee?.id || index}>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center">
                <div
                  className="bg-gray-700 text-xs text-white rounded-full w-8 h-8 flex items-center justify-center cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedEmail(attendee.emailId);
                  }}
                >
                  {attendee?.name && getInitials(attendee?.name)}
                </div>
                {selectedEmail === attendee.emailId && (
                  <ProfileCardPopup
                    emailToFormat={attendee.emailId}
                    onClose={() => setSelectedEmail(null)}
                    position={popupPosition()}
                    customStyles={{
                      width: "25rem",
                      maxWidth: "90vw",
                    }}
                  />
                )}
                <div className="flex flex-col ml-2 max-w-full">
                  <h3 className="text-sm font-lato font-bold text-black break-all flex items-center">
                    <span className="flex flex-wrap">
                      {attendee?.name}
                      {/* <span
                        className={`ml-2 mr-2 ${getStatusStyle(attendee?.status)}`}
                      >
                        {getStatusText(attendee?.status)}
                      </span> */}
                    </span>
                  </h3>
                  <p className="text-xs font-lato font-medium text-primary-moStGrey">
                    {attendee?.designation}
                  </p>
                </div>
              </div>
              {userEmail === attendee?.emailId ? (
                <div className="ml-auto">
                  <Label
                    textColor="text-primary-moSDarkGreen text-xs"
                    backgroundColor="bg-primary-moSlightGreen"
                    borderRadius="rounded-md"
                    text={"You"}
                    customStyle={{
                      width: "10rem",
                      height: "4rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  />
                </div>
              ) : attendee?.isOptional ? (
                <div className="ml-auto">
                  <Label
                    textColor="text-gray-500 text-xs"
                    backgroundColor="bg-gray-200"
                    borderRadius="rounded-md"
                    text={"Optional"}
                    customStyle={{
                      width: "10rem",
                      height: "4rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  />
                </div>
              ) : null}
            </div>
            <hr className="border-t border-gray-300" />
          </React.Fragment>
        ))}
      </ul>
    </div>
  );
};

export default AttendeesList;
