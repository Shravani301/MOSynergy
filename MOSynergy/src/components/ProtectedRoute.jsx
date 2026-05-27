import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { acquireTokenSilent, clearUserToken } from "../redux/slices/UserSlice";
import { toast } from "react-toastify";
import Loader from "./custom/Loader/Loader";

const ProtectedRoute = ({ children, isAuthorized }) => {
  const dispatch = useDispatch();
  const [isValidSession, setIsValidSession] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const validateSession = async () => {
      if (!isAuthorized) {
        if (isMounted) {
          setIsValidSession(false);
          setIsCheckingSession(false);
        }
        return;
      }

      try {
        const response = await dispatch(acquireTokenSilent()).unwrap();
        if (response.accessToken && isMounted) {
          setIsValidSession(true);
        } else {
          throw new Error("Token acquisition failed.");
        }
      } catch (error) {
        if (isMounted) {
          dispatch(clearUserToken());
          toast.error("Session expired. Please log in again.");
          setIsValidSession(false);
        }
      } finally {
        if (isMounted) {
          setIsCheckingSession(false);
        }
      }
    };

    validateSession();

    return () => {
      isMounted = false;
    };
  }, [isAuthorized, dispatch]);

  if (isCheckingSession) {
    return <Loader />;
  }

  if (!isAuthorized || !isValidSession) {
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;
