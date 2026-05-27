import React, { useEffect, useState } from "react";
import { ICONS } from "../../../constants/icons";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { askToJoinMeeting } from "../../../redux/slices/MeetingSlice";

const WithdrawPopup = ({
  isOpen,
  onClose,
  eventId,
  userEmail,
  handleRefresh,
  afterWithdraw,
  actionMessage,
  onDashboardPopupClose,
}) => {
  const dispatch = useDispatch();
  const [isMobileView, setIsMobileView] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.outerWidth <= 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleWithdrawRequest = () => {
    dispatch(
      askToJoinMeeting({
        eventId,
        requesterEmail: userEmail,
        action: 7,
        requesterMessage: actionMessage ? actionMessage : "",
      })
    )
      .then(() => {
        handleRefresh();
        toast.success("Request withdrawn!");
        onClose();
        if (afterWithdraw) {
          afterWithdraw();
        }
        if (onDashboardPopupClose) {
          onDashboardPopupClose();
        }
      })
      .catch((error) => {
        toast.error(error.message || "Failed to withdraw request!");
      });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      {!isMobileView && (
        <div className="bg-white p-6 rounded-lg shadow-lg w-96 relative">
          <button
            className="absolute top-2 right-2 text-gray-500"
            onClick={onClose}
          >
            <ICONS.CLOSE />
          </button>
          <div className="flex flex-col items-center">
            <ICONS.RSVPICON className="w-12 h-12 mx-auto mb-4" />
            <h2 className="text-lg font-bold">Withdraw!</h2>
            <p className="text-sm text-gray-700 text-center my-3 pl-8 pr-8">
              Are you sure you want to withdraw request for this event?
            </p>
            <div className="flex justify-between w-full mt-4 mb-3">
              <button
                className="bg-black text-white px-4 py-2 rounded-md w-1/2 mr-2"
                onClick={onClose}
              >
                No! Don't
              </button>
              <button
                className="border border-red-500 text-red-500 px-4 py-2 rounded-md w-1/2"
                onClick={handleWithdrawRequest}
              >
                Yes! Withdraw
              </button>
            </div>
          </div>
        </div>
      )}
      {isMobileView && (
        <div className="fixed inset-0 flex items-end bg-black bg-opacity-50 z-20">
          <div className="bg-white pt-8 pb-3 px-8 rounded-t-2xl shadow-lg w-full relative">
            <button
              className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center 
                              text-black border border-gray-300 rounded-full hover:text-black"
              onClick={onClose}
            >
              <ICONS.CLOSE className="w-4 h-4" />
            </button>
            <div className="flex flex-col items-center">
              <ICONS.RSVPICON className="w-14 h-14 mx-auto mb-4" />
              <h2 className="text-lg font-bold">Withdraw!</h2>
              <p className="text-sm text-gray-700 text-center my-4 px-6 ">
                Are you sure you want to withdraw request for this event?
              </p>
              <div className="relative -mx-8">
                <hr className="border-gray-300 w-screen" />
              </div>
              <div className="flex justify-between w-full mt-4 mb-1">
                <button
                  className="bg-black text-white px-4 py-2 rounded-md w-1/2 mr-2"
                  onClick={onClose}
                >
                  No! Don't
                </button>
                <button
                  className="border border-red-700 text-red-700 px-4 py-2 rounded-md w-1/2"
                  onClick={handleWithdrawRequest}
                >
                  Yes! Withdraw
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WithdrawPopup;
