import React, { useEffect, useState } from "react";
import Label from "../../custom/CustomLabel/Label";

const ExploreChat = ({ data }) => {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const requestIds = data.eventRetryRequest.map((request) => request.id);

    const filteredMessages = data.eventRetryTrail
      .filter((trail) => {
        const requesterMessage = trail.requesterMessage?.trim() || "";
        const organiserMessage = trail.organiserMessage?.trim() || "";
        return (
          requestIds.includes(trail.meetingEventRetryId) &&
          (requesterMessage || organiserMessage) &&
          trail.statusId !== 7
        );
      })
      .map((trail) => {
        const date = new Date(trail.cdDate);
        return {
          text: trail.requesterMessage || trail.organiserMessage,
          isRequesterMessage: !!trail.requesterMessage,
          date: `${date.getDate()} ${date.toLocaleDateString("en-US", {
            month: "long",
          })}`,
          time: date
            .toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })
            .toLowerCase(),
          status: trail.statusId,
        };
      });

    setMessages(filteredMessages);
  }, [data]);

  const getBackgroundColor = (message) => {
    if (message.status === 1) return "bg-primary-moSlightGreen";
    if (message.status === 2) return "bg-primary-moSlightRed";
    return message.isRequesterMessage
      ? "bg-primary-molightOrange"
      : "bg-primary-moSlightGreen";
  };

  const getStatusLabel = (status) => {
    if (status === 1) {
      return {
        text: "ACCEPTED",
        textColor: "text-white",
        bgColor: "bg-primary-moSDarkGreen",
      };
    }
    if (status === 2) {
      return {
        text: "DECLINED",
        textColor: "text-white",
        bgColor: "bg-primary-moDarkRed",
      };
    }
    if (status === 3) {
      return {
        text: "PENDING",
        textColor: "text-white",
        bgColor: "bg-primary-moOrange",
      };
    }
    return null;
  };

  return (
    <div>
      <div className="text-sm font-bold mb-2 mt-2">Your messages:</div>
      <div className="flex-1 overflow-y-auto flex flex-col">
        {messages.map((message, index) => {
          const statusLabel = getStatusLabel(message.status);
          return (
            <div key={index} className="flex flex-col items-start mb-3">
              <div
                className={`self-end w-full px-4 pt-4 pb-1 shadow-sm relative ${getBackgroundColor(message)}`}
                style={{
                  borderRadius: "12px",
                  textAlign: "left",
                  minHeight: "auto",
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                }}
              >
                {message.isRequesterMessage && (
                  <p className="text-xs mb-1">You,</p>
                )}
                {message.status === 2 && (
                  <p className="text-xs mb-1">Reason for decline,</p>
                )}
                {statusLabel && (
                  <div className="absolute top-2 right-2 mb-2">
                    <span className="text-[0.7rem] text-primary-moSgrey">
                      Status:{" "}
                    </span>
                    <Label
                      textColor={statusLabel.textColor}
                      backgroundColor={statusLabel.bgColor}
                      borderRadius="rounded-sm"
                      text={statusLabel.text}
                      textSize="text-[0.6rem]"
                      containerPadding="px-2 py-[0.1rem]"
                    />
                  </div>
                )}
                <p className="text-black text-sm font-semibold my-2">
                  {message.text}
                </p>
                <span className="text-primary-moSgrey text-[0.7rem]">
                  {message.time} {message.date}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExploreChat;
