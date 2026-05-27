import React, { useEffect, useState } from "react";
import { ICONS } from "../../../constants/icons";
import { getInitials } from "../../../utils/StringConvertor";
import WithdrawPopup from "./WithdrawPopup";
import ProfileCardPopup from "../../UserInfo/ProfileCardPopup";

const ExploreCard = ({
  heading,
  clientName,
  clientDesignation,
  companyName,
  date,
  time,
  organizerDetails,
  action,
  backgroundColor,
  textColor,
  handlePopupOpen,
  statusId,
  isDisabled,
  id,
  userEmail,
  retryCount,
  handleRefresh,
  ifAllDay,
}) => {
  const [isConfirmPopupOpen, setIsConfirmPopupOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.outerWidth <= 768);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [popupDirection, setPopupDirection] = useState("bottom");

  useEffect(() => {
    const handleResize = () => setIsMobile(window.outerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getStatus = (statusId) => {
    switch (statusId) {
      case 1:
        return {
          text: "ACCEPTED",
          bgColor: "bg-primary-moSlightGreen",
          textColor: "text-primary-moSDarkGreen",
        };
      case 2:
        return {
          text: "DECLINED",
          bgColor: "bg-primary-moSlightRed",
          textColor: "text-primary-moSred",
        };
      case 3:
        return {
          text: "PENDING",
          bgColor: "bg-primary-moSlightOrange",
          textColor: "text-primary-moSorange",
        };
      default:
        return null;
    }
  };

  const status = getStatus(statusId);

  const handleShowMore = (event, email) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const position = { top: "40px", left: "0rem" };

    const viewWidth = window.innerWidth;
    const viewHeight = window.innerHeight;

    if (rect.left + 300 > viewWidth) {
      position.left = "-5rem";
    }

    if (rect.top + 380 > viewHeight) {
      position.top = "-400px";
    }

    if (rect.right + 300 > viewWidth) {
      position.left = `-${rect.width + 10}px`;
    }

    setPopupDirection(position);
    setSelectedEmail(email);
  };

  return (
    <>
      <div
        className="relative border rounded-lg p-4 shadow-sm bg-white transition-shadow
        cursor-pointer hover:shadow-md"
        onClick={() => handlePopupOpen(false)}
      >
        {status && (
          <div
            className={`absolute px-3 py-1 text-xs font-bold
         ${status.bgColor} ${status.textColor}
         top-0 right-0
         sm:top-2 sm:right-2
         rounded-tr-md rounded-bl-md md:rounded-md
       `}
          >
            {status.text}
          </div>
        )}

        <div>
          <div className="flex flex-col truncate">
            <h3
              className={`text-md font-bold text-black whitespace-nowrap overflow-hidden text-ellipsis w-full
    ${status ? "pr-20" : ""}`}
            >
              {heading}
            </h3>

            <p className="text-sm font-bold text-gray-600 mt-3 w-full max-w-full whitespace-nowrap overflow-hidden text-ellipsis">
              {clientName
                ?.split(" ")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")}
              <span className="font-normal ml-1">
                {clientDesignation && companyName
                  ? `${clientDesignation}, ${companyName}`
                  : clientDesignation || companyName || ""}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 pr-2 text-sm font-medium text-gray-700 mt-4">
            <div className="flex items-center whitespace-nowrap">
              <span className="mr-2">
                <ICONS.CALENDAR />
              </span>
              {date}
            </div>
            {!ifAllDay && (
              <div className="flex items-center whitespace-nowrap">
                <span className="mr-2">
                  <ICONS.CLOCKICON />
                </span>
                {time}
              </div>
            )}
          </div>
        </div>

        <hr className="my-4" />

        <div className="flex items-center justify-between gap-2 mt-4">
          <div
            className="flex items-center space-x-1 relative"
            onClick={(e) => {
              e.stopPropagation();
              handleShowMore(e, organizerDetails.email);
            }}
          >
            <div
              className="bg-gray-700 text-white text-xs rounded-full w-8 h-8
                flex items-center justify-center"
            >
              {organizerDetails.name && getInitials(organizerDetails.name)}
            </div>

            {selectedEmail && (
              <ProfileCardPopup
                emailToFormat={selectedEmail}
                onClose={() => setSelectedEmail(null)}
                position={popupDirection}
                customStyles={{
                  width: "25rem",
                  maxWidth: "90vw",
                  bottom: "0",
                }}
              />
            )}

            <div className="truncate">
              <p className="text-sm font-bold truncate w-full max-w-[10rem] sm:max-w-[8vw]">
                By {organizerDetails.name}
              </p>
              <p className="text-sm text-gray-600 truncate w-full max-w-[8rem] sm:max-w-[8vw]">
                {organizerDetails.role}
              </p>
            </div>
          </div>

          {action === "Withdraw Request" ? (
            <button
              className={`flex justify-center items-center w-[150px] h-[40px] text-xs
      rounded-md whitespace-nowrap ${backgroundColor} ${textColor}
      disabled:bg-primary-mogrey disabled:text-primary-moSdarkGrey
      font-semibold disabled:cursor-not-allowed`}
              onClick={(e) => {
                e.stopPropagation();
                setIsConfirmPopupOpen(true);
              }}
              disabled={isDisabled}
            >
              {isMobile ? "Withdraw" : "Withdraw Request"}
            </button>
          ) : (
            <button
              className={`flex justify-center items-center w-[150px] h-[40px] text-xs
      rounded-md whitespace-nowrap ${backgroundColor} ${textColor} ${
        action === "Detail" ? `border grey-400 font-medium` : ""
      }
      disabled:bg-primary-mogrey disabled:text-primary-moSdarkGrey
      font-semibold disabled:cursor-not-allowed`}
              disabled={isDisabled}
              onClick={(e) => {
                e.stopPropagation();
                handlePopupOpen(true);
              }}
            >
              {action}
            </button>
          )}
        </div>
      </div>

      {isConfirmPopupOpen && (
        <WithdrawPopup
          isOpen={isConfirmPopupOpen}
          onClose={() => setIsConfirmPopupOpen(false)}
          eventId={id}
          userEmail={userEmail}
          handleRefresh={handleRefresh}
        />
      )}
    </>
  );
};

export default ExploreCard;
