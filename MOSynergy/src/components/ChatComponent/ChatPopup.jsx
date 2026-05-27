import React, { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import CustomInputField from "../custom/CustomInput/CustomInputField";
import { BsExclamationCircle } from "react-icons/bs";
import CustomButton from "../custom/CustomButton";

const ChatPopup = ({ userName, userTitle, userImage, onClose }) => {
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState([]);
  const [isMessageDeclined, setIsMessageDeclined] = useState(false);
  const [isRequestSent, setIsRequestSent] = useState(false);
  const [isReceiverView, setIsReceiverView] = useState(true);
  const [declineMessage, setDeclineMessage] = useState("");
  const [showValidationError, setShowValidationError] = useState(false);

  const handleInputChange = (value) => {
    setInputValue(value);
  };

  const handleMessageChange = (value) => {
    setDeclineMessage(value);
    setShowValidationError(false);
  };

  const handleSubmit = () => {
    if (inputValue.trim()) {
      const newMessage = {
        text: inputValue,
        date: new Date().toLocaleDateString("en-US", {
          day: "2-digit",
          month: "long",
        }),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages([...messages, newMessage]);
      setInputValue("");
      setIsRequestSent(true);
    }
  };

  const handleWithdraw = () => {
    setIsRequestSent(false);
    setMessages([]);
  };

  const handleAccept = () => {
    const newMessage = {
      text: `Request Accepted: ${declineMessage}`,
      date: new Date().toLocaleDateString("en-US", {
        day: "2-digit",
        month: "long",
      }),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages([...messages, newMessage]);
  };

  const handleDecline = () => {
    if (!declineMessage) {
      setShowValidationError(true);
    } else {
      setIsMessageDeclined(true);
      const newMessage = {
        text: `Decline Reason: ${declineMessage}`,
        date: new Date().toLocaleDateString("en-US", {
          day: "2-digit",
          month: "long",
        }),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setShowValidationError(false);
      setMessages([...messages, newMessage]);
      setDeclineMessage("");
    }
  };

  const handleRevokeDecline = () => {
    setIsMessageDeclined(false);
    setDeclineMessage("");
  };

  return (
    <div className="fixed right-5 w-[350px] h-[530px] shadow-lg bg-primary-moChatBorder rounded-lg border border-primary-moChatBorder flex flex-col">
      <div className="flex items-center h-[80px] rounded-t-lg justify-between bg-white p-3 border-b border-gray-200">
        <div className="flex items-center">
          <img
            src={userImage}
            alt="User"
            className="w-10 h-10 rounded-full mr-3"
          />
          <div>
            <h3 className="text-base leading-6 font-lato font-bold text-black">
              {userName}
            </h3>
            <p className="text-sm font-lato font-medium text-primary-moStGrey">
              {userTitle}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button className="p-2 rounded-full border-primary-moSgrey border">
            <BsExclamationCircle size={14} className="text-primary-moStGrey" />
          </button>
          <button
            className="p-2 rounded-full border-primary-moSgrey border"
            onClick={onClose}
          >
            <RxCross2 size={14} className="text-primary-moStGrey" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4">
        {messages &&
          messages.length > 0 &&
          messages.map((message, index) => (
            <div key={index} className="flex flex-col items-center space-y-2">
              <div className="flex items-center text-primary-moSdarkGrey justify-center w-auto h-[24px] bg-zinc-200 rounded-md text-xs font-lato font-bold px-3">
                {message.date}
              </div>

              <div
                className="self-end w-72 p-4 bg-white rounded-lg shadow-md"
                style={{
                  borderRadius: "12px",
                  background: "#FFF",
                  minHeight: "72px",
                  textAlign: "left",
                }}
              >
                <p className="text-black text-sm">{message.text}</p>
              </div>

              <span className="text-primary-moStGrey text-xs self-end block">
                {message.time}
              </span>
            </div>
          ))}
      </div>

      <div className="p-4 border-t bg-white rounded-b-lg border-gray-200">
        {isReceiverView ? (
          <>
            {!isMessageDeclined ? (
              <>
                <CustomInputField
                  placeholder="Type your response here"
                  height="45px"
                  width="100%"
                  textColor="text-primary-moStGrey"
                  borderRadius="8px"
                  backgroundColor="bg-primary-moSlightGrey"
                  borderColor="border-primary-moSgrey"
                  onChange={handleMessageChange}
                  value={declineMessage}
                  additionalClasses="w-full mb-3 text-start text-sm placeholder-center placeholder:text-primary-moStGrey"
                />
                {showValidationError && (
                  <p className="text-red-500 text-sm mb-2">
                    Please provide a valid reason to decline.
                  </p>
                )}
                <div className="flex space-x-2">
                  <CustomButton
                    label="Accept"
                    borderColor="border-green-500"
                    bgClr="bg-green-500"
                    txtClr="text-white text-bold text-sm font-lato"
                    btnWidth="w-1/2"
                    btnHeight="h-11"
                    handleClick={handleAccept}
                  />
                  <CustomButton
                    label="Decline"
                    borderColor="border-red-500"
                    bgClr="bg-red-500"
                    txtClr="text-white text-bold text-sm font-lato"
                    btnWidth="w-1/2"
                    btnHeight="h-11"
                    handleClick={handleDecline}
                  />
                </div>
              </>
            ) : (
              <CustomButton
                label="Revoke Decline"
                borderColor="border-black"
                bgClr="bg-black"
                txtClr="text-white text-bold text-sm font-lato"
                btnWidth="w-full"
                btnHeight="h-11"
                handleClick={handleRevokeDecline}
              />
            )}
          </>
        ) : (
          <>
            {!isRequestSent ? (
              <>
                <CustomInputField
                  placeholder="Describe reason to join"
                  height="45px"
                  width="100%"
                  textColor="text-primary-moStGrey"
                  borderRadius="8px"
                  backgroundColor="bg-primary-moSlightGrey"
                  borderColor="border-primary-moSgrey"
                  onChange={handleInputChange}
                  value={inputValue}
                  additionalClasses="w-full mb-3 text-start text-sm placeholder-center placeholder:text-primary-moStGrey"
                />
                <CustomButton
                  label="Send Request"
                  borderColor={`${inputValue?.length ? "border-primary-moSgreen" : "border-primary-moSgrey"}`}
                  bgClr={`${inputValue?.length ? "bg-primary-moSgreen" : "bg-primary-moSgrey"}`}
                  txtClr={`${inputValue?.length ? "text-white text-bold text-sm font-lato" : "text-primary-moSdarkGrey text-bold text-sm font-lato"}`}
                  btnWidth="w-full"
                  btnHeight="h-11"
                  handleClick={handleSubmit}
                  btnPadding="px-2 py-1"
                />
              </>
            ) : (
              <CustomButton
                label="Withdraw Request"
                borderColor="border-red-500"
                bgClr="bg-red-500"
                txtClr="text-white text-bold text-sm font-lato"
                btnWidth="w-full"
                btnHeight="h-11"
                handleClick={handleWithdraw}
                btnPadding="px-2 py-1"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ChatPopup;
