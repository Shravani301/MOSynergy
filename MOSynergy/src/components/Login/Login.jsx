import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  loginPopup,
  checkAuthorize,
  clearUserToken,
} from "../../redux/slices/UserSlice";
import { ICONS } from "../../constants/icons";
import { toast } from "react-toastify";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, userEmail } = useSelector((state) => state.user);

  const [loginFailed, setLoginFailed] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [showSignIn, setShowSignIn] = useState(true);

  const successToastShown = useRef(false);

  const handleLogin = async () => {
    setLoginFailed(false);
    setLoginSuccess(false);
    setShowSignIn(false);

    try {
      await dispatch(loginPopup()).unwrap();
    } catch (error) {
      setLoginFailed(true);
    }
  };

  useEffect(() => {
    if (userEmail) {
      const checkAuthorization = async () => {
        try {
          const response = await dispatch(checkAuthorize(userEmail)).unwrap();
          if (response.data.isAuthorized) {
            setLoginSuccess(true);
            successToastShown.current = true;
            toast.success("Login successful!");
            setTimeout(() => navigate("/calendar"), 2000);
          } else {
            setLoginSuccess(false);
            toast.error("You are not authorized!");
          }
        } catch (error) {
          console.error("Authorization check failed:", error);
        }
      };

      checkAuthorization();
    }
  }, [userEmail, dispatch, navigate]);

  const handleTryAgain = () => {
    dispatch(clearUserToken());
    setLoginFailed(false);
    setLoginSuccess(false);
    setShowSignIn(true);
  };

  useEffect(() => {
    if (error) {
      setLoginFailed(true);
      setShowSignIn(false);
    }
  }, [error]);

  return (
    <div
      className="bg-white w-full max-w-[90%] h-auto rounded-[20px] p-5 relative mx-auto 
    sm:max-w-[36rem] sm:max-h-[41rem] sm:rounded-[20px]"
    >
      <div className="flex flex-col p-4 mt-4 sm:p-5 sm:mt-6">
        <div className="flex items-center gap-1 justify-center">
          <ICONS.LOGO className="w-12 h-12" />
          <ICONS.LOGOLABEL className="w-24 h-10 mt-1" />
        </div>
        <div className="mt-5 sm:mt-7">
          <h3 className="text-xl sm:text-3xl font-bold text-center">
            Welcome to Mo Calendar
          </h3>
          <p className="text-sm text-primary-moSgrey mt-2 text-center">
            You can now Connect, Collaborate & Create Synergies with the ongoing
            events and unlock potential opportunities.
          </p>
          <hr className="mt-5 sm:mt-6 mb-6 sm:mb-7" />
          <div>
            {loginSuccess ? (
              <>
                <div
                  className="flex justify-center items-center mx-auto w-12 h-12 p-2 
                  bg-primary-moSDarkGreen rounded-full mb-4"
                >
                  <ICONS.RIGHTMARKWITHCIRCLE className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-center text-lg">
                  Login Successful!
                </h3>
                <p className="text-sm text-primary-moSgrey mt-3 mb-1 text-center">
                  You're being redirected shortly...
                </p>
              </>
            ) : loginFailed ? (
              <>
                <div
                  className="flex justify-center items-center mx-auto w-12 h-12 p-2 
                  bg-primary-moSred rounded-full mb-4"
                >
                  <ICONS.WARNING className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-center text-lg">Login Failed!</h3>
                <p className="text-sm text-primary-moSgrey mt-3 mb-1 text-center">
                  Something went wrong. Please try again.
                </p>
                <button
                  type="button"
                  onClick={handleTryAgain}
                  className="w-full text-center p-3 rounded-lg mt-6 text-lg 
                  font-bold text-white bg-primary-moSbtnBlue"
                >
                  Try Again
                </button>
              </>
            ) : showSignIn ? (
              <>
                <h3 className="font-bold text-center text-lg">
                  Sign In via Outlook Microsoft
                </h3>
                <p
                  className="text-sm text-primary-moSgrey mt-3 mb-1 
              text-center"
                >
                  You will be redirected to Microsoft outlook login portal via
                  official email id and password you will get logged in
                  automatically
                </p>
                <button
                  type="button"
                  onClick={handleLogin}
                  className="w-full text-center p-3 rounded-lg mt-6 text-lg 
                  font-bold text-white bg-primary-moSbtnBlue"
                >
                  Sign In
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
