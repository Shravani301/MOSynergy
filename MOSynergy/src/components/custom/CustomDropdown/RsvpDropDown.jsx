import React, { useState, useRef, useEffect } from "react";
import { ICONS } from "../../../constants/icons";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { updateRsvp } from "../../../redux/slices/EventsSlice";
import { BsCheckLg } from "react-icons/bs";

const options = [
  {
    value: "Accept",
    label: "Accept",
    icon: <ICONS.RIGHTMARKWITHCIRCLE className="w-5 h-5 text-green-500" />,
  },
  {
    value: "Tentative",
    label: "Tentative",
    icon: <ICONS.QUESTIONMARK className="w-5 h-5 text-gray-500" />,
  },
  {
    value: "Declined",
    label: "Decline",
    icon: <ICONS.CROSSWITHCIRCLE className="w-5 h-5 text-red-500" />,
  },
];

const mapStatusToOption = (status) => {
  switch (status) {
    case "1":
      return options.find((option) => option.value === "Accept");
    case "8":
      return options.find((option) => option.value === "Tentative");
    case "2":
      return options.find((option) => option.value === "Declined");
    default:
      return null;
  }
};

const RsvpDropDown = ({ attendeeStatus, eventID, onClose, handleRefresh }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.events.updateRsvp);
  const [isOpen, setIsOpen] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [pendingOption, setPendingOption] = useState(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const defaultOption = mapStatusToOption(attendeeStatus);
    setSelectedOption(defaultOption);
  }, [attendeeStatus]);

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

  const toggleDropdown = () => setIsOpen((prev) => !prev);

  const handleOptionClick = (option) => {
    setPendingOption(option);
    setShowPopup(true);
  };

  const confirmOption = async (response) => {
    try {
      setShowPopup(false);
      setIsOpen(false);
      setSelectedOption(pendingOption);

      await dispatch(
        updateRsvp({
          eventId: eventID,
          action: pendingOption.value,
          sendResponse: response,
        })
      ).unwrap();
      onClose();
      handleRefresh();
      if (response) {
        toast.success("RSVP response has been sent successfully!");
      } else {
        toast.success("RSVP response has been sent successfully!");
      }
    } catch (error) {
      toast.error(error || "Failed to update RSVP!");
    }
  };

  const cancelOption = () => {
    setShowPopup(false);
    setPendingOption(null);
  };

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={toggleDropdown}
        className={`flex items-center justify-between h-9 px-4 py-2 bg-white border border-gray-300 
    rounded-lg shadow-sm text-sm transition-all ${
      isMobileView ? "w-full mb-2" : "w-auto "
    }`}
        disabled={loading}
      >
        <span className="flex items-center gap-2">
          {selectedOption && <span>{selectedOption.icon}</span>}
          <span className="text-gray-700">
            {selectedOption ? (
              selectedOption.label
            ) : (
              <div className="flex items-center">
                <ICONS.QUESTIONMARK className="w-5 h-5 text-gray-500 mr-1" />
                <span className="font-bold">RSVP</span>
              </div>
            )}
          </span>
        </span>
        <span className="ml-2">
          {isOpen ? (
            <ICONS.DROPUP className="w-3 h-3" />
          ) : (
            <ICONS.DROPDOWN className="w-3 h-3" />
          )}
        </span>
      </button>

      {isOpen && (
        <div
          className={`absolute left-0 z-10 mt-2 bg-white border border-gray-200 
      divide-y divide-gray-100 rounded-lg shadow-lg transition-all ${
        isMobileView ? "w-full" : "w-40 md:-left-10"
      }`}
        >
          <div className="px-4 py-2 text-sm flex justify-between items-center font-semibold text-gray-500">
            <span>SELECT</span>
            <button onClick={() => setIsOpen(false)}>
              <ICONS.CLOSE className="w-6 h-6" />
            </button>
          </div>

          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => handleOptionClick(option)}
              className={`flex items-center justify-between gap-2 px-4 py-2 cursor-pointer hover:bg-gray-100 ${
                option.value === selectedOption?.value ? "bg-gray-100" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{option.icon}</span>
                <span
                  className={`text-gray-700  ${
                    option.value === selectedOption?.value
                      ? "font-semibold"
                      : ""
                  }`}
                >
                  {option.label}
                </span>
              </div>
              {option.value === selectedOption?.value && (
                <BsCheckLg className="w-4 h-4 text-black" />
              )}
            </div>
          ))}
        </div>
      )}

      {!isMobileView && showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96 relative">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              onClick={cancelOption}
            >
              <ICONS.CLOSE className="w-6 h-6" />
            </button>
            <div className="text-center">
              <ICONS.RSVPICON className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-lg font-bold">RSVP Response</h3>
              <p className="text-sm text-black mt-2">
                Are you sure you want to send the response to the organizer via
                email?
              </p>
            </div>
            <div className="mt-4 flex justify-between">
              <button
                onClick={() => confirmOption(false)}
                className="px-8 py-2 bg-white text-gray-700 rounded-lg border border-gray-300"
              >
                No! Don’t
              </button>
              <button
                onClick={() => confirmOption(true)}
                className="px-8 py-2 bg-primary-moSBlack text-white rounded-lg"
              >
                Yes! Send
              </button>
            </div>
          </div>
        </div>
      )}
      {isMobileView && showPopup && (
        <div className="fixed inset-0 flex items-end bg-black bg-opacity-50 z-20">
          <div
            className="bg-white  pb-3 px-8 rounded-t-2xl shadow-lg w-full relative"
            style={{ top: "1.438rem" }}
          >
            {/* <button
        className="absolute top-4 right-4 text-gray-500 hover:text-black"
        onClick={cancelOption}
      >
        ✕
      </button> */}
            <button
              className="absolute top-4 right-4 w-6 h-6 flex items-center justify-center 
          text-black border border-primary-mogrey rounded-full hover:text-black"
              onClick={cancelOption}
            >
              <ICONS.CLOSE className="w-4 h-4" />
            </button>

            <div className=" p-6 text-center mt-10">
              <ICONS.RSVPICON className="w-14 h-14 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-black mt-3">
                RSVP Response
              </h3>
              <p className="text-m text-black-600 mt-3 mb-3">
                Are you sure you want to send the response to organiser via
                mail?
              </p>
            </div>
            <div className="relative -mx-8">
              <hr className="border-gray-300 w-screen" />
            </div>
            <div className="p-4 mb-2 flex justify-between ">
              <button
                onClick={() => confirmOption(false)}
                className="w-full px-4 py-2 bg-white text-black border border-gray-300 rounded-lg"
              >
                No! Don’t
              </button>
              <button
                onClick={() => confirmOption(true)}
                className="w-full px-3 py-2 bg-black text-white rounded-lg ml-2"
              >
                Yes! Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RsvpDropDown;
