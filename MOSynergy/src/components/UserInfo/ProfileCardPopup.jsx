import React, { useEffect, useState, useRef, useCallback } from "react";
import CustomButton from "../custom/CustomButton";
import { ICONS } from "../../constants/icons";
import UserInfoDetails from "./UserInfoDetails";
import OrganizationHierarchy from "./OrganizationHierarchy";
import { useDispatch, useSelector } from "react-redux";
import {
  clearEmployeeDetailsByEmail,
  clearEmployeeHierarchy,
  fetchEmployeeDetailsByEmail,
  fetchEmployeeHierarchy,
} from "../../redux/slices/EmployeeSlice";
import { extractNameFromEmail, getInitials } from "../../utils/StringConvertor";
import LoaderSpinNormal from "../custom/Loader/LoaderSpinNormal";
import { toast } from "react-toastify";

const ProfileCardPopup = ({
  emailToFormat,
  onClose,
  position = { top: "50px", left: "50px" },
  customStyles = {},
  width = "w-[90%]",
}) => {
  const dispatch = useDispatch();
  const popupRef = useRef(null);
  const hasShownErrorToast = useRef(false);
  const isFetchingDetails = useRef(false);
  const isFetchingHierarchy = useRef(false);

  const [activeTab, setActiveTab] = useState("contact");
  const [isMobileView, setIsMobileView] = useState(window.outerWidth <= 768);
  const [isVisible, setIsVisible] = useState(false);
  const [nestedHierarchy, setNestedHierarchy] = useState([]);
  const [isHierarchyLoading, setIsHierarchyLoading] = useState(false);
  const [userDetails, setUserDetails] = useState({});

  const {
    topHierarchy = [],
    reportees = [],
    loading,
    error,
  } = useSelector((state) => state.employees);
  const empData = useSelector((state) => state.employees.employeeData);
  const empDataByEmail = useSelector(
    (state) => state.employees.employeeDataByEmail
  );

  const handleClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300);
  }, [onClose]);

  const transformToHierarchy = (topHierarchy = [], reportees = []) => {
    if (!topHierarchy.length && !reportees.length) return [];

    const idToNodeMap = {};
    [...topHierarchy, ...reportees].forEach((employee) => {
      if (employee?.id) {
        idToNodeMap[employee.id] = { ...employee, children: [] };
      }
    });
    if (!reportees.length) {
      return topHierarchy.map((top) => idToNodeMap[top.id]).filter(Boolean);
    }
    if (!topHierarchy.length && reportees.length) {
      return [idToNodeMap[reportees[0].id]];
    }

    reportees.forEach((reportee, index) => {
      if (reportee?.id) {
        if (index === 0 && topHierarchy.length) {
          const parent = topHierarchy[0];
          idToNodeMap[parent.id]?.children.push(idToNodeMap[reportee.id]);
        } else if (index > 0) {
          const parent = reportees[index - 1];
          idToNodeMap[parent.id]?.children.push(idToNodeMap[reportee.id]);
        }
      }
    });
    return topHierarchy.map((top) => idToNodeMap[top.id]).filter(Boolean);
  };

  const formatEmail = (email) => {
    if (!email) return "";
    return email.replace(/\.(?=[^@]*@)/g, "");
  };

  const renderContent = () => (
    <>
      {loading ? (
        <LoaderSpinNormal />
      ) : nestedHierarchy && !error ? (
        <>
          <div
            className={`flex ${isMobileView ? "justify-between" : ""} items-center p-4 relative`}
          >
            <div className="w-10 h-10 rounded-full overflow-hidden cursor-pointer">
              {!emailToFormat && empData?.imageUrl ? (
                <img
                  src={empData.imageUrl}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center 
                                text-white bg-black rounded-full"
                >
                  {emailToFormat && empDataByEmail?.length !== 0
                    ? getInitials(
                        `${empDataByEmail?.firstName || ""} ${empDataByEmail?.lastName || ""}`.trim()
                      )
                    : emailToFormat && empDataByEmail?.length === 0
                      ? getInitials(
                          `${userDetails?.firstName || ""} ${userDetails?.lastName || ""}`.trim()
                        )
                      : getInitials(
                          `${empData?.firstName || ""} ${empData?.lastName || ""}`.trim()
                        ) || "Unknown"}
                </div>
              )}
            </div>
            <div className="ml-2">
              <h2 className="text-lg text-black font-bold">
                {emailToFormat && empDataByEmail?.length !== 0
                  ? `${empDataByEmail?.firstName || ""} ${empDataByEmail?.lastName || ""}`.trim()
                  : emailToFormat && empDataByEmail?.length === 0
                    ? `${userDetails?.firstName || ""} ${userDetails?.lastName || ""}`.trim()
                    : `${empData?.firstName || ""} ${empData?.lastName || ""}`.trim() ||
                      "Unknown"}
              </h2>
              <p className="text-gray-500 text-sm">
                {emailToFormat
                  ? empDataByEmail?.designation
                  : empData?.designation}
              </p>
            </div>
            <CustomButton
              handleClick={handleClose}
              bgClr="bg-none"
              txtClr="text-black"
              icon={ICONS.CLOSE}
              btnWidth="w-6"
              btnHeight="h-6"
              iconWidth="w-full"
              iconHeight="h-full"
              btnPadding="p-0"
              margin={isMobileView ? "mt-2 mr-2" : "absolute right-0 -top-1"}
            />
          </div>
          <div className="flex gap-2 items-center border-b border-primary-moSlightGrey">
            <button
              className={`w-1/2 py-2 text-center font-medium ${
                activeTab === "contact"
                  ? "text-black border-b-2 border-black"
                  : "text-primary-moSdarkGrey"
              }`}
              onClick={() => setActiveTab("contact")}
            >
              Contact Info
            </button>
            <button
              className={`w-1/2 py-2 text-center font-medium ${
                activeTab === "organization"
                  ? "text-black border-b-2 border-black"
                  : "text-primary-moSdarkGrey"
              }`}
              onClick={() => setActiveTab("organization")}
            >
              Organization
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {activeTab === "contact" && (
              <div className="text-black">
                <UserInfoDetails
                  email={
                    emailToFormat && empDataByEmail?.length !== 0
                      ? empDataByEmail?.email
                      : emailToFormat && empDataByEmail?.length === 0
                        ? emailToFormat
                        : empData?.email || "Unknown"
                  }
                  department={
                    emailToFormat
                      ? empDataByEmail?.department || "Unknown"
                      : empData?.department || "Unknown"
                  }
                  workPhone={
                    emailToFormat
                      ? empDataByEmail?.phone || "Unknown"
                      : empData?.phone || "Unknown"
                  }
                  mobile={
                    emailToFormat
                      ? empDataByEmail?.phone || "Unknown"
                      : empData?.phone || "Unknown"
                  }
                  company={
                    emailToFormat
                      ? empDataByEmail?.company || "Unknown"
                      : empData?.company || "Unknown"
                  }
                  location={
                    emailToFormat
                      ? empDataByEmail?.location || "Unknown"
                      : empData?.location || "Unknown"
                  }
                />
              </div>
            )}

            {activeTab === "organization" &&
              (isHierarchyLoading ? (
                <div className="text-center text-gray-500 p-4">
                  Loading hierarchy...
                </div>
              ) : (emailToFormat &&
                  empDataByEmail &&
                  nestedHierarchy.length > 0) ||
                (!emailToFormat && empData && nestedHierarchy.length > 0) ? (
                <div className="text-black">
                  <OrganizationHierarchy hierarchy={nestedHierarchy} />
                </div>
              ) : (
                <p className="text-gray-500 text-center p-4 mt-4">
                  No organizational hierarchy available.
                </p>
              ))}
          </div>
        </>
      ) : null}
    </>
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.outerWidth <= 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    if (!emailToFormat) {
      setNestedHierarchy([]);
      setIsHierarchyLoading(false);
      return;
    }
    isFetchingDetails.current = true;

    const formattedEmail = formatEmail(emailToFormat);

    dispatch(clearEmployeeDetailsByEmail());
    dispatch(clearEmployeeHierarchy());
    setNestedHierarchy([]);
    setIsHierarchyLoading(true);

    dispatch(fetchEmployeeDetailsByEmail(formattedEmail))
      .unwrap()
      .catch(() => {
        toast.error("Unable to fetch employee details. Please try again.");
      })
      .finally(() => {
        isFetchingDetails.current = false;
      });
  }, [dispatch, emailToFormat]);

  useEffect(() => {
    let azureId = emailToFormat ? empDataByEmail?.azureId : empData?.azureId;

    if (!azureId || isFetchingHierarchy.current) {
      setNestedHierarchy([]);
      setIsHierarchyLoading(false);
      return;
    }
    isFetchingHierarchy.current = true;

    dispatch(clearEmployeeHierarchy());
    setNestedHierarchy([]);
    setIsHierarchyLoading(true);

    dispatch(fetchEmployeeHierarchy(azureId))
      .unwrap()
      .catch(() => {
        toast.error("Unable to fetch employee hierarchy. Please try again.");
      })
      .finally(() => {
        isFetchingHierarchy.current = false;
        setIsHierarchyLoading(false);
      });
  }, [dispatch, emailToFormat, empDataByEmail, empData]);

  useEffect(() => {
    if (!topHierarchy.length && !reportees.length) {
      setNestedHierarchy([]);
      return;
    }
    if (emailToFormat && empDataByEmail?.email !== emailToFormat) {
      setNestedHierarchy([]);
      return;
    }
    setNestedHierarchy(transformToHierarchy(topHierarchy, reportees));
  }, [topHierarchy, reportees, emailToFormat, empDataByEmail]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        handleClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClose]);

  useEffect(() => {
    if (error && !hasShownErrorToast.current) {
      toast.error("Unable to fetch data. Please try again later.");
      hasShownErrorToast.current = true;
    }
  }, [error]);

  useEffect(() => {
    if (isVisible) {
      window.addEventListener("scroll", handleClose);
    } else {
      window.removeEventListener("scroll", handleClose);
    }

    return () => {
      window.removeEventListener("scroll", handleClose);
    };
  }, [handleClose,isVisible]);

  useEffect(() => {
    if (emailToFormat && empDataByEmail?.length === 0) {
      setUserDetails(extractNameFromEmail(emailToFormat));
    }
  }, [emailToFormat, empDataByEmail]);

  return isMobileView && !error ? (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="fixed inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />
      <div
        className={`fixed bottom-0 inset-x-0 transform transition-transform duration-300 ease-in-out ${
          isVisible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div
          ref={popupRef}
          className="bg-white rounded-t-2xl overflow-hidden flex flex-col p-4 max-h-[75vh] h-full pb-16"
        >
          <div className="h-1.5 w-12 bg-gray-300 rounded-full mx-auto" />
          {renderContent()}
        </div>
      </div>
    </div>
  ) : !error ? (
    <div
      ref={popupRef}
      className={`absolute bg-white z-50 flex flex-col p-4 ${width} max-w-md 
      h-[80%] sm:h-[400px] rounded-lg shadow-grey`}
      style={{
        top: position?.top,
        left: position?.left,
        width: customStyles.width || "",
        maxWidth: customStyles.maxWidth || "",
        bottom: customStyles.bottom || "",
      }}
    >
      {renderContent()}
    </div>
  ) : null;
};

export default ProfileCardPopup;
