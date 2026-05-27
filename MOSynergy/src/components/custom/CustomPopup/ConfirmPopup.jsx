import React, { useEffect, useState } from "react";
import { ICONS } from "../../../constants/icons";

const ConfirmPopup = ({
  isOpen,
  onClose,
  title = "Confirm Action",
  message = "Are you sure you want to proceed with this action?",
  confirmText = "Yes! Cancel",
  cancelText = "No! Don't",
  confirmColor = "text-white bg-black text-bold",
  cancelColor = "text-black bg-white border border-primary-mosgrey text-bold",
  icon = ICONS.RSVPICON,
  iconColor = "bg-primary-moSred text-white",
  width = "w-96",
  onConfirm,
}) => {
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

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      {!isMobileView && (
        <div className={`bg-white p-6 rounded-2xl shadow-lg ${width} relative`}>
          <button
            className="absolute top-2 right-2 text-gray-500"
            onClick={onClose}
          >
            <ICONS.CLOSE />
          </button>
          <div className="flex flex-col items-center">
            {icon && (
              <span
                className={`w-10 h-10 flex items-center justify-center rounded-full ${iconColor}`}
              >
                {React.createElement(icon, { className: "w-6 h-6" })}
              </span>
            )}
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="text-sm text-black-700 text-center my-3 px-8">
              {message}
            </p>
            <div className="flex justify-between w-full mt-4">
              <button
                className={`px-4 py-2 font-semibold rounded-md w-1/2 mr-2 ${cancelColor}`}
                onClick={onClose}
              >
                {cancelText}
              </button>
              <button
                className={`border px-4 py-2 font-semibold rounded-md w-1/2 ${confirmColor}`}
                onClick={handleConfirm}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    {isMobileView && (
  <div className="fixed inset-0 flex items-end bg-black bg-opacity-50 z-20">
    <div className={`bg-white pt-8 pb-3 px-8 rounded-t-2xl shadow-lg w-full ${width} relative`}>
      <button
        className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center 
                   text-black border border-gray-300 rounded-full hover:text-black"
        onClick={onClose}
      >
        <ICONS.CLOSE className="w-4 h-4" />
      </button>

            <div className="flex flex-col items-center">
              {icon && (
                <span
                  className={`w-14 h-14 flex items-center justify-center mt-2 mb-2 rounded-full ${iconColor}`}
                >
                  {React.createElement(icon, { className: "w-6 h-6" })}
                </span>
              )}
              <h2 className="text-lg font-bold mt-1 ">{title}</h2>
              <p className="text-m text-black-700 text-center my-2  px-8 mb-10">
                {message}
              </p>
              <div className="relative -mx-8">
                <hr className="border-gray-300 w-screen" />
              </div>

              <div className="flex justify-between w-full mt-5 mb-1">
                <button
                  className={`px-4 py-2 rounded-md w-1/2 mr-2 border ${cancelColor}`}
                  onClick={onClose}
                >
                  {cancelText}
                </button>
                <button
                  className={`border px-4 py-2 rounded-md w-1/2 ${confirmColor}`}
                  onClick={handleConfirm}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConfirmPopup;
