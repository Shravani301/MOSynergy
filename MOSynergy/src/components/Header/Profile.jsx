import React, { useEffect, useRef, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { ICONS } from "../../constants/icons";
import { useDispatch, useSelector } from "react-redux";
import { clearUserToken } from "../../redux/slices/UserSlice";
import { fetchEmployeeDetails } from "../../redux/slices/EmployeeSlice";
import { getInitials } from "../../utils/StringConvertor";
import ProfileCardPopup from "../UserInfo/ProfileCardPopup";
import { useNavigate } from "react-router-dom";

const Profile = ({ setIsPopupOpen }) => {
  const navigate = useNavigate();
  const popupRef = useRef(null);
  const dispatch = useDispatch();
  const { userName, userAzureId } = useSelector((state) => state.user);
  const empData = useSelector((state) => state.employees.employeeData);

  const [isNestedPopupOpen, setIsNestedPopupOpen] = useState(false);

  const handleLogout = () => {
    dispatch(clearUserToken());
  };

  const handleAdmin = () => {
    navigate("/admin");
  };

  const handleProfileHover = () => {
    setIsNestedPopupOpen(true);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setIsPopupOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setIsPopupOpen]);

  useEffect(() => {
    if (userAzureId) {
      dispatch(fetchEmployeeDetails(userAzureId));
    }
  }, [dispatch, userAzureId]);

  return (
    <div
      ref={popupRef}
      className="absolute top-12 right-0 w-80 bg-white shadow-lg 
      rounded-lg p-4 border border-gray-200 z-50"
      style={{ right: "10px", maxWidth: "calc(100vw - 20px)" }}
    >
      <button
        className="rounded-full border border-gray-300 hover:border-gray-600 
        transition p-2 absolute top-2 right-2 text-gray-600 hover:text-black"
        onClick={(event) => {
          event.stopPropagation();
          setIsPopupOpen(false);
        }}
        aria-label="Close"
      >
        <XMarkIcon className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-2 mb-4">
        <div
          className="relative bg-gray-900 text-white rounded-full w-10 
          h-10 flex items-center justify-center cursor-pointer overflow-visible"
          onClick={() => setIsNestedPopupOpen(!isNestedPopupOpen)}
          onMouseEnter={handleProfileHover}
        >
          {empData?.imageUrl ? (
            <img
              src={empData.imageUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            userName && getInitials(userName)
          )}
          <div
            className="absolute -bottom-0 -right-0 w-3 h-3 bg-primary-moSgreen 
            rounded-full border-2 border-white"
          ></div>
        </div>{" "}
        <div>
          <p className="font-semibold text-gray-800">{userName}</p>
          <p className="text-sm text-gray-500">{empData?.designation || ""}</p>
        </div>
      </div>

      {isNestedPopupOpen && userName && empData && (
        <div
          className="absolute top-16 left-0 z-90 w-[30rem]"
          style={{
            top: "70px",
            left: "-150px",
          }}
          onMouseEnter={handleProfileHover}
        >
          <ProfileCardPopup
            onClose={() => setIsNestedPopupOpen(false)}
            position={{ top: "60px", left: "0" }}
          />
        </div>
      )}

      {/* <hr className="my-3 border-gray-300" />
      <button
        className="text-black font-medium text-left flex items-center
        gap-3 cursor-pointer w-full"
        onClick={handleAdmin}
      >
        <ICONS.ADMIN />
        <span>Admin</span>
      </button> */}
      <hr className="my-3 border-gray-300" />
      {/* <div className="flex justify-between items-center">
        <label
          htmlFor="notificationToggle"
          className="flex items-center gap-2 font-semibold cursor-pointer"
        >
          <ICONS.BELL className="text-black"/>
          <span className="text-gray-800">Turn On Notifications</span>
        </label>
 
        <input
          id="notificationToggle"
          type="checkbox"
          className="sr-only peer"
          checked={isNotificationsOn}
          onChange={handleToggle}
        />
        <div className="relative inline-block w-10 h-6">
          <div className="w-full h-full bg-gray-200 rounded-full 
          peer-checked:bg-blue-600"></div>
          <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white 
          border border-gray-300 rounded-full transition-transform 
          peer-checked:translate-x-4"></div>
        </div>
      </div> */}

      {/* <hr className="my-3 border-gray-300" /> */}
      <div className="flex flex-col gap-2">
        <button
          className="text-red-600 font-medium text-left flex items-center gap-2"
          onClick={handleLogout}
        >
          <ICONS.LOGOUTARROW />
          <span>Logout</span>
        </button>
        {/* <hr className="my-2 border-gray-300" />
 
        <button
          className="text-red-600 font-medium text-left flex items-center gap-2"
          onClick={() => handleLogout(true)}
        >
          <ICONS.LOGOUTARROW />
          <span>Logout From All Devices</span>
        </button> */}
      </div>
    </div>
  );
};

export default Profile;
