import React, { useState, useEffect, useRef } from "react";
import CustomInputField from "../../custom/CustomInput/CustomInputField";
import CustomButton from "../../custom/CustomButton";
import { toast } from "react-toastify";
import ProfileCardPopup from "../../UserInfo/ProfileCardPopup";
import WithdrawPopup from "../../Explore/ExploreContent/WithdrawPopup";
import Label from "../../custom/CustomLabel/Label";
import { useDispatch, useSelector } from "react-redux";
import { meetingRequest } from "../../../redux/slices/DashboardSlice";
import { askToJoinMeeting } from "../../../redux/slices/MeetingSlice";

const ChatComponent = ({
  selectedRowData,
  isEmployeeData,
  onClose,
  refreshData,
}) => {
  const dispatch = useDispatch();
  const [isConfirmPopupOpen, setIsConfirmPopupOpen] = useState(false);
  const [isProfilePopupOpen, setIsProfilePopupOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [declineMessage, setDeclineMessage] = useState("");
  const [showValidationError, setShowValidationError] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [disabledButtons, setDisabledButtons] = useState({});
  const { userEmail } = useSelector((state) => state.user);
  const [isMobileView, setIsMobileView] = useState(false);

  const statusId = selectedRowData?.retry?.statusId;
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }

    const handleResize = () => {
      setIsMobileView(window.outerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (
      selectedRowData?.eventRetryTrail?.length &&
      selectedRowData?.retry?.id
    ) {
      const filteredMessages = selectedRowData.eventRetryTrail
        .filter(
          (trail) => trail.meetingEventRetryId === selectedRowData.retry.id
        )
        .map((trail) => {
          const dateObj = new Date(trail.cdDate);
          return {
            text: trail.requesterMessage || trail.organiserMessage,
            isRequesterMessage: !!trail.requesterMessage,
            retryId: selectedRowData?.retry?.statusId,
            isDeclinedMessage: !!trail.organiserMessage && statusId === 2,
            date: `${dateObj.getDate()} ${dateObj.toLocaleString("en-US", { month: "long" })}`,
            time: dateObj
              .toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
              .toLowerCase(),
          };
        });
      setMessages(filteredMessages);
    }
  }, [selectedRowData, statusId]);

  const handleMessageChange = (value) => {
    if (value.length <= 250) {
      setDeclineMessage(value);
      setShowValidationError(false);
    } else {
      setShowValidationError(true);
    }
  };

  const handleActionMessageChange = (value) => {
    setActionMessage(value);
  };

  const handleApiCall = (action, message) => {
    const requestId = selectedRowData?.matchingRequest?.id;

    setDisabledButtons((prev) => ({ ...prev, [requestId]: true }));

    const requestBody = {
      retryId: selectedRowData?.matchingRequest?.id,
      action,
      organiserMessage: message || "",
    };

    dispatch(meetingRequest(requestBody))
      .then((response) => {
        const { payload } = response;
        const statusCode = payload?.statusCode || response?.meta?.requestStatus;
        const apiMessage =
          payload?.message ||
          (statusCode === 200 || statusCode === "fulfilled"
            ? "Action completed successfully!"
            : "Something went wrong. Please try again.");

        if (statusCode === 200 || statusCode === "fulfilled") {
          toast.success(
            action === 1
              ? payload?.message || "Meeting accepted successfully!"
              : action === 2
                ? payload?.message || "Meeting declined successfully!"
                : action === 4
                  ? payload?.message || "Acceptance revoked successfully!"
                  : action === 5
                    ? payload?.message || "Decline revoked successfully!"
                    : apiMessage
          );
          onClose();
          refreshData();
        } else {
          toast.error(
            payload?.message || "Something went wrong. Please try again."
          );
        }
      })
      .catch((error) => {
        console.error("API call failed:", error);
        toast.error("Failed to process your request. Please try again.");
      });
  };

  const calculatePopupPosition = () => {
    const position = { top: "40px", left: "-10rem" };

    const viewportWidth = window.outerWidth;
    const viewportHeight = window.outerWidth;

    if (dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();

      if (rect.left + 500 > viewportWidth) {
        position.left = "0px";
      }

      if (rect.top + 400 > viewportHeight) {
        position.top = "-420px";
      }
    }

    return position;
  };

  const getMessageBackgroundColor = (retryId, isDeclinedMessage) => {
    if (retryId === 1) {
        return "bg-primary-moSlightGreen";
    } else if (retryId === 2 && isDeclinedMessage) {
        return "bg-primary-moSLightOrange";
    } else {
        return "bg-primary-molightOrange";
    }
  };

  const handleEmployeeAction = (action) => {
    const message =
      actionMessage.trim() || (action === 7 ? "Withdraw" : "Re-initiated");
    const requestBody = {
      eventId: selectedRowData?.retry?.eventId,
      requesterEmail: userEmail,
      requesterMessage: message,
      action,
    };

    dispatch(askToJoinMeeting(requestBody))
      .then((response) => {
        const { payload } = response;
        const statusCode = payload?.statusCode || response?.meta?.requestStatus;
        const apiMessage =
          payload?.message ||
          (statusCode === 200 || statusCode === "fulfilled"
            ? "Action completed successfully!"
            : "Something went wrong. Please try again.");

        if (statusCode === 200 || statusCode === "fulfilled") {
          toast.success(
            payload?.message ||
              (action === 7
                ? "Request withdrawn successfully!"
                : action === 6
                  ? "Request re-initiated successfully!"
                  : apiMessage)
          );
          onClose();
          refreshData();
        } else {
          toast.error(
            payload?.message || "Something went wrong. Please try again."
          );
        }
      })
      .catch((error) => {
        console.error("API call failed:", error);
        toast.error("Failed to process your request. Please try again.");
      });
  };

  const getPriorityDescription = (priorityId) => {
    switch (priorityId) {
      case 1:
        return "ACCEPTED";
      case 2:
        return "DECLINED";
      case 3:
        return "PENDING";
      case 0:
      default:
        return "PENDING";
    }
  };

  return (
    <div className="relative w-md h-[400px] flex flex-col">
      <div className="flex justify-between mb-4">
        <div className="flex items-center justify-between w-full">
          <div
            onClick={() => setIsProfilePopupOpen(true)}
            className="flex items-center cursor-pointer"
          >
            <div
              className="w-8 h-8 rounded-full bg-gray-500 flex items-center 
          justify-center text-white cursor-pointer"
            >
              {`${
                isEmployeeData
                  ? selectedRowData?.eventDetails?.organiserName?.[0]
                  : selectedRowData?.retry?.employeeName?.[0] || ""
              }`}
            </div>
            <div className="ml-2">
              <h3 className="text-sm pt-1 font-lato font-bold text-black">
                {isEmployeeData
                  ? selectedRowData?.eventDetails?.organiserName
                  : selectedRowData?.retry?.employeeName}
              </h3>
              <p className="text-xs font-lato font-medium text-primary-moSgrey">
                {isEmployeeData
                  ? selectedRowData?.eventDetails?.organiserDesignation
                  : selectedRowData?.attendee?.position}
              </p>
            </div>
          </div>
          <div>
            <Label
              textColor="text-white text-xs"
              backgroundColor={
                selectedRowData?.retry?.statusId === 3
                  ? "bg-primary-moSorange"
                  : selectedRowData?.retry?.statusId === 2
                    ? "bg-primary-moSred"
                    : selectedRowData?.retry?.statusId === 1
                      ? "bg-primary-moSDarkGreen"
                      : "bg-primary-moSorange"
              }
              borderRadius="rounded-md"
              width="w-12"
              height="h-4"
              text={getPriorityDescription(selectedRowData?.retry?.statusId)}
            />
          </div>
        </div>
      </div>
      <div className="h-56 flex-1 overflow-y-auto flex flex-col">
        {messages.map((message, index) =>
          message?.text?.length ? (
            <div
              key={index}
              className={`flex flex-col mb-3 ${message.isRequesterMessage ? "ml-10" : "ml-0"}`}
            >
              <div
                className={`w-full p-4 shadow-sm relative ${getMessageBackgroundColor(message.retryId, message.isDeclinedMessage)}`}
                style={{
                  borderRadius: "12px",
                  textAlign: "left",
                  minHeight: "72px",
                }}
              >
                <div className="text-black break-all break-words text-sm mb-6 font-bold">
                  {message.isDeclinedMessage && (
                    <p className="text-sm font-light mb-1">
                      Reason for declining,
                    </p>
                  )}
                  {message.text}
                </div>
                <span className="absolute bottom-2 text-primary-moSgrey text-xs">
                  {message.time} {message.date}
                </span>
              </div>
            </div>
          ) : null
        )}
      </div>

      <div
        className={isMobileView && statusId === 1?"mt-auto w-full p-[10px] bg-white flex flex-col justify-between":"mt-auto w-full p-[10px] bg-white border-t border-gray-200 flex flex-col justify-between"}
      >
        {!isEmployeeData && statusId === 3 && (
          <>
            <div className="">
              {showValidationError && (
                <p className="text-primary-moSred text-xs mb-3 font-medium font-lato">
                  Please give a valid reason to proceed with decline{" "}
                  <span className="text-primary-moSred">*</span>
                </p>
              )}
              <CustomInputField
                placeholder="Type your reason to decline..."
                height="45px"
                width="100%"
                ref={inputRef}
                textColor="text-primary-moStGrey"
                borderRadius="8px"
                backgroundColor="bg-primary-moSlightGrey"
                borderColor={`border ${
                  showValidationError
                    ? "border-primary-moSred bg-primary-moSlightRed"
                    : "border-primary-mogrey"
                }`}
                onChange={(e) => {
                  handleMessageChange(e);
                  setShowValidationError(false);
                }}
                value={declineMessage}
                additionalClasses={`w-full mb-3 text-start text-sm placeholder-center 
                  placeholder:text-black placeholder:pt-1 ${
                    showValidationError
                      ? "border-primary-moSred bg-primary-moSLightOrange"
                      : ""
                  }`}
              />
            </div>
            <div className="flex gap-3">
              <CustomButton
                label="Accept"
                borderColor="border-primary-moSDarkGreen"
                bgClr="bg-primary-moSDarkGreen"
                txtClr="text-white text-sm font-lato"
                fontWeight="font-bold"
                btnWidth="w-1/2"
                btnHeight="h-11"
                disabled={disabledButtons[selectedRowData?.matchingRequest?.id]}
                handleClick={(e) => {
                  handleApiCall(1, "");
                }}
              />
              <CustomButton
                label="Decline"
                borderColor="border-red-500"
                bgClr="bg-red-500"
                txtClr="text-white text-sm font-lato"
                btnWidth="w-1/2"
                fontWeight="font-bold"
                btnHeight="h-11"
                disabled={disabledButtons[selectedRowData?.matchingRequest?.id]}
                handleClick={(e) => {
                  if (!declineMessage.trim()) {
                    setShowValidationError(true);
                    return;
                  } else {
                    setShowValidationError(false);
                  }
                  handleApiCall(2, declineMessage);
                }}
              />
            </div>
          </>
        )}

        {isEmployeeData && (
          <div className="flex flex-col gap-3">
            {statusId === 2 && !selectedRowData?.isDisabled && (
              <>
                {showValidationError && (
                  <p className="text-primary-moSred text-xs font-medium font-lato">
                    Please give a valid reason to proceed with Re-Initiate
                    <span className="text-primary-moSred">*</span>
                  </p>
                )}
                <CustomInputField
                  placeholder="Type your reason to Re-Initiate..."
                  height="45px"
                  width="100%"
                  ref={inputRef}
                  textColor="text-primary-moStGrey"
                  borderRadius="8px"
                  backgroundColor="bg-primary-moSlightGrey"
                  borderColor={`border ${
                    showValidationError
                      ? "border-primary-moSred bg-primary-moSlightRed"
                      : "border-primary-mogrey"
                  }`}
                  onChange={(e) => {
                    handleActionMessageChange(e);
                    setShowValidationError(false);
                  }}
                  value={actionMessage}
                  additionalClasses={`w-full mb-1 text-start text-sm placeholder-center 
                    placeholder:text-black placeholder:pt-1 ${
                      showValidationError
                        ? "border-red-500 bg-primary-moSlightRed"
                        : ""
                    }`}
                />
              </>
            )}
            {statusId === 3 && (
              <CustomButton
                label="Withdraw Request"
                borderColor="border-primary-moDarkRed"
                bgClr="bg-primary-moDarkRed"
                fontWeight="font-bold"
                txtClr="text-white text-sm font-lato"
                btnWidth="w-full"
                btnHeight="h-11"
                handleClick={(e) => {
                  setIsConfirmPopupOpen(true);
                }}
              />
            )}
            {statusId === 2 && (
              <CustomButton
                label="Re-Initiate Request"
                bgClr={
                  selectedRowData?.isDisabled
                    ? "bg-primary-mogrey"
                    : "bg-primary-moSDarkGreen"
                }
                txtClr={
                  selectedRowData?.isDisabled
                    ? "text-primary-moSdarkGrey  text-bold text-sm font-lato"
                    : "text-white text-sm font-lato"
                }
                btnWidth="w-full"
                fontWeight="font-bold"
                btnHeight="h-11"
                disabled={
                  disabledButtons[selectedRowData?.retry?.eventId] ||
                  selectedRowData?.isDisabled
                }
                handleClick={(e) => {
                  if (selectedRowData?.isDisabled) {
                    e.preventDefault();
                    return;
                  }
                  if (!actionMessage.trim()) {
                    setShowValidationError(true);
                    return;
                  } else {
                    setShowValidationError(false);
                  }
                  handleEmployeeAction(6);
                }}
              />
            )}
            {statusId === 1 && !isMobileView && (
              <CustomButton
                label="Accepted"
                fontWeight="font-bold"
                borderColor="border-primary-moSDarkGreen"
                bgClr="bg-primary-moSDarkGreen"
                txtClr="text-white text-sm font-lato"
                btnWidth="w-full"
                btnHeight="h-11"
                disabled
              />
            )}
          </div>
        )}

        {statusId === 2 && !isEmployeeData && (
          <CustomButton
            label="Revoke Decline"
            borderColor="border-primary-moSDarkGreen"
            bgClr="bg-primary-moSDarkGreen"
            fontWeight="font-bold"
            txtClr="text-white text-sm font-lato"
            btnWidth="w-full"
            disabled={disabledButtons[selectedRowData?.matchingRequest?.id]}
            btnHeight="h-11"
            handleClick={(e) => {
              handleApiCall(5, "");
            }}
          />
        )}
        {statusId === 1 && !isEmployeeData && (
          <CustomButton
            label="Revoke Acceptance"
            borderColor="border-primary-moSred"
            bgClr="bg-primary-moSred"
            fontWeight="font-bold"
            txtClr="text-white text-sm font-lato"
            btnWidth="w-full"
            disabled={disabledButtons[selectedRowData?.matchingRequest?.id]}
            btnHeight="h-11"
            handleClick={(e) => {
              handleApiCall(4, "");
            }}
          />
        )}
        {isConfirmPopupOpen && (
          <WithdrawPopup
            isOpen={isConfirmPopupOpen}
            onClose={() => setIsConfirmPopupOpen(false)}
            eventId={selectedRowData?.retry?.eventId}
            userEmail={selectedRowData?.retry?.requesterEmail}
            handleRefresh={refreshData}
            actionMessage={actionMessage}
            onDashboardPopupClose={onClose}
          />
        )}
        {isProfilePopupOpen && (
          <ProfileCardPopup
            emailToFormat={
              isEmployeeData
                ? selectedRowData?.eventDetails?.organiserEmail
                : selectedRowData?.retry?.requesterEmail
            }
            onClose={() => {
              setIsProfilePopupOpen(false);
            }}
            width="w-[25rem]"
            position={calculatePopupPosition()}
          />
        )}
      </div>
    </div>
  );
};

export default ChatComponent;
