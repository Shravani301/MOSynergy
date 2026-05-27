import React, { useEffect, Suspense, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Header from "./components/Header/Header";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { MsalProvider } from "@azure/msal-react";
import {
  acquireTokenSilent,
  clearUserToken,
  initializeUserState,
} from "./redux/slices/UserSlice";
import ProtectedRoute from "./components/ProtectedRoute";
import Loader from "./components/custom/Loader/Loader";
import AdminPage from "./pages/AdminDashboard/AdminPage";

const DashboardPage = React.lazy(
  () => import("./pages/Dashboard/DashboardPage")
);
const LoginPage = React.lazy(() => import("./pages/Login/LoginPage"));
const NotFound = React.lazy(
  () => import("./components/custom/NotFound/NotFound")
);
const ExplorePage = React.lazy(() => import("./pages/Explore/ExplorePage"));
const CreateEventPage = React.lazy(
  () => import("./pages/CreateEvent/CreateEventPage")
);
const CalendarPage = React.lazy(() => import("./pages/Calendar/CalendarPage"));

const App = ({ instance }) => {
  const location = useLocation();
  const dispatch = useDispatch();

  const { isAuthorized, isInitialized } = useSelector((state) => state.user);

  const headerRoutes = ["/calendar", "/explore", "/dashboard", "/admin"];
  const showHeader = headerRoutes.includes(location.pathname);

  const [refreshInterval, setRefreshInterval] = useState(null);

  useEffect(() => {
    dispatch(initializeUserState());
  }, [dispatch]);

  useEffect(() => {
    let isMounted = true;

    const checkAuthentication = async () => {
      if (isAuthorized) {
        try {
          await dispatch(acquireTokenSilent()).unwrap();
        } catch (error) {
          if (isMounted) {
            toast.error("Session expired. Please log in again.");
            dispatch(clearUserToken());
          }
        }
      }
    };

    if (isInitialized) {
      checkAuthentication();
      if (!refreshInterval) {
        const interval = setInterval(
          () => {
            checkAuthentication();
          },
          30 * 60 * 1000
        );
        setRefreshInterval(interval);
      }
    }

    return () => {
      isMounted = false;
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [dispatch, isAuthorized, isInitialized, refreshInterval]);

  if (!isInitialized) return <Loader />;

  return (
    <MsalProvider instance={instance}>
      <div
        className={`font-lato w-full h-screen 
          ${
            location.pathname.includes("calendar")
              ? "overflow-y-hidden bg-primary-moSlightGrey"
              : ""
          }`}
      >
        {showHeader && <Header pathname={location.pathname} />}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />

        <Suspense fallback={<Loader />}>
          <Routes>
            <Route
              path="/calendar"
              element={
                <ProtectedRoute isAuthorized={isAuthorized}>
                  <CalendarPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/explore"
              element={
                <ProtectedRoute isAuthorized={isAuthorized}>
                  <ExplorePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/createEvent"
              element={
                <ProtectedRoute isAuthorized={isAuthorized}>
                  <CreateEventPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute isAuthorized={isAuthorized}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute isAuthorized={isAuthorized}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<LoginPage />} />
            <Route
              path="*"
              element={
                <NotFound
                  label="No page found"
                  message="Please check for other pages"
                />
              }
            />
          </Routes>
        </Suspense>
      </div>
    </MsalProvider>
  );
};

export default App;
