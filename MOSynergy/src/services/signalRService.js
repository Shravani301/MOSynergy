import {
  HttpTransportType,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";
import store from "../redux/index";

const SIGNALR_URL = `${process.env.REACT_APP_SIGNAL_URL}`;

let connection = null;
let retryTimeout = null;

const user = store.getState();
const email = user?.user?.userEmail;

export const startConnection = async () => {
  try {
    await stopConnection(); // Cleanup any existing connection

    if (!email) {
      console.error("No user email found - cannot connect to SignalR");
      return;
    }

    connection = new HubConnectionBuilder()
      .withUrl(`${SIGNALR_URL}?email=${encodeURIComponent(email)}`, {
        transport: HttpTransportType.WebSockets,
        skipNegotiation: true,
      })
      .configureLogging(LogLevel.Information)
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (retryContext) => {
          if (retryContext.elapsedMilliseconds < 15000) {
            return Math.min(
              1000 * Math.pow(2, retryContext.previousRetryCount),
              10000
            );
          }
          return null;
        },
      })
      .build();

    connection.onclose((error) => {
      console.log("🔌 Connection closed. Reconnecting...");
      if (error) console.error("SignalR close error:", error);
      startConnection(); // Reconnect
    });

    // Add your ReceiveNotification listener
    connection.on("ReceiveNotification", (message) => {
      console.log(`📧 ${""} - 📝 ${message}`);
    });

    await connection.start();
    console.log("✅ Connected to /synergyapi/NotificationHub");
  } catch (err) {
    console.error("❌ SignalR connection error:", err);
    retryTimeout = setTimeout(startConnection, 5000);
  }
};

export const stopConnection = async () => {
  if (retryTimeout) {
    clearTimeout(retryTimeout);
    retryTimeout = null;
  }

  if (connection) {
    try {
      await connection.stop();
      console.log("❎ SignalR Disconnected");
    } catch (err) {
      console.error("Disconnection error: ", err);
    }
    connection = null;
  }
};

export const onMessageReceived = (methodName, callback) => {
  if (connection) {
    connection.on(methodName, callback);
    return () => connection.off(methodName, callback);
  }
  return () => {};
};

export const sendMessage = async (methodName, ...args) => {
  if (!connection) {
    console.error("❗ No active connection");
    return;
  }

  try {
    await connection.invoke(methodName, ...args);
  } catch (err) {
    console.error("❌ Error sending message: ", err);
    throw err;
  }
};