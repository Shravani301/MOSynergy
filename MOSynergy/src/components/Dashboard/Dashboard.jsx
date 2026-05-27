import React, { useState, useMemo, useEffect } from "react";
import DashboardHeader from "./DashboardHeader";
import DashboardTable from "./DashboardTable";
import { useDispatch, useSelector } from "react-redux";
import {
  getEventDetailsByOrganiserEmail,
  getEventDetailsByEmployeeEmail,
} from "../../redux/slices/DashboardSlice";
import { setFilteredDashboardEvents } from "../../redux/slices/DashboardFilterSlice";
import { toast } from "react-toastify";

const Dashboard = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("received");
  const [activeStatus, setActiveStatus] = useState("pending");
  const [tabData, setTabData] = useState([]);
  const { userEmail } = useSelector((state) => state.user);
  const [isEmployeeData, setIsEmployeeData] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [localData, setLocalData] = useState([]);
  const [filtersCleared, setFiltersCleared] = useState(false);

  const counts = useMemo(() => {
    const counts = { pending: 0, accepted: 0, declined: 0 };

    if (!tabData?.data?.length) {
      return counts;
    }

    tabData.data.forEach((event) => {
      const retryRequests = event?.eventRetryRequest || [];

      if (retryRequests.length > 0) {
        retryRequests.forEach((retry) => {
          if (retry.statusId === 3) counts.pending += 1;
          if (retry.statusId === 1) counts.accepted += 1;
          if (retry.statusId === 2) counts.declined += 1;
        });
      }
    });

    return counts;
  }, [tabData]);

  const modifiedData = useMemo(() => {
    if (!tabData?.data?.length) {
      return [];
    }

    return tabData.data.filter((event) => {
      const retryRequests = event?.eventRetryRequest || [];

      return retryRequests.some((retry) => {
        if (activeStatus === "pending") return retry.statusId === 3;
        if (activeStatus === "accepted") return retry.statusId === 1;
        if (activeStatus === "declined") return retry.statusId === 2;
        return false;
      });
    });
  }, [tabData, activeStatus]);

  const refreshData = () => {
    setRefreshKey((prevKey) => prevKey + 1);
  };

  useEffect(() => {
    if (activeTab === "received") {
      setTabData([]);
      setIsEmployeeData(false);
      dispatch(getEventDetailsByOrganiserEmail(userEmail))
        .then((result) => {
          setTabData(result.payload || []);
        })
        .catch((err) => toast.error("Error fetching data"));
    } else if (activeTab === "sent") {
      setTabData([]);
      setIsEmployeeData(true);
      dispatch(getEventDetailsByEmployeeEmail(userEmail))
        .then((result) => {
          setTabData(result.payload || []);
        })
        .catch((err) => toast.error("Error fetching data"));
    }
  }, [activeTab, dispatch, userEmail, refreshKey]);

  useEffect(() => {
    if (filtersCleared) {
      dispatch(setFilteredDashboardEvents(localData));
      setFiltersCleared(false);
    } else {
      setLocalData(modifiedData);
      dispatch(setFilteredDashboardEvents(modifiedData));
    }
  }, [dispatch, modifiedData, filtersCleared, localData]);

  return (
    <>
      <DashboardHeader
        activeTab={activeTab}
        counts={counts}
        setActiveTab={setActiveTab}
        activeStatus={activeStatus}
        setActiveStatus={setActiveStatus}
        setFiltersCleared={setFiltersCleared}
        localData={localData}
      />
      <DashboardTable
        activeTab={activeTab}
        activeStatus={activeStatus}
        isEmployeeData={isEmployeeData}
        refreshData={refreshData}
      />
    </>
  );
};

export default Dashboard;
