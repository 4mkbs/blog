import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useContext,
} from "react";
import {
  refreshSession,
  setAccessToken,
  setSessionEndHandler,
  usersAPI,
} from "../services/api";
import { messageOf } from "../utils/messages";

// Not a secret. It only saves visitors who never signed in a refresh request.
const SIGNED_IN = "signedIn";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => localStorage.getItem(SIGNED_IN) !== null);
  const [error, setError] = useState(null);

  const clear = useCallback(() => {
    localStorage.removeItem(SIGNED_IN);
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    // Older versions kept a 30-day token here
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    setSessionEndHandler(clear);

    if (localStorage.getItem(SIGNED_IN) === null) return;
    refreshSession()
      .then(setUser, (err) => {
        if ([401, 403].includes(err.response?.status)) clear();
      })
      .finally(() => setLoading(false));
  }, [clear]);

  // Runs a request that returns the user, and keeps its error for the page
  const run = useCallback(async (request, fallback) => {
    setError(null);
    try {
      const { data } = await request();
      setUser(data);
      return data;
    } catch (err) {
      const message = messageOf(err, fallback);
      setError(message);
      throw new Error(message, { cause: err });
    }
  }, []);

  const signIn = useCallback(
    async (request, fallback) => {
      const data = await run(request, fallback);
      setAccessToken(data.token);
      localStorage.setItem(SIGNED_IN, "1");
      return data;
    },
    [run]
  );

  const register = useCallback(
    (name, email, password) =>
      signIn(() => usersAPI.register({ name, email, password }), "Registration failed"),
    [signIn]
  );

  const login = useCallback(
    (email, password) => signIn(() => usersAPI.login({ email, password }), "Login failed"),
    [signIn]
  );

  /** After something else changed the account, such as a verified address. */
  const reloadUser = useCallback(() => run(() => usersAPI.getProfile(), "Update failed"), [run]);

  const updateProfile = useCallback(
    (updates) => run(() => usersAPI.updateProfile(updates), "Update failed"),
    [run]
  );

  const logout = useCallback(async () => {
    setError(null);
    try {
      await usersAPI.logout();
      clear();
    } catch {
      // The cookie is still valid, so do not pretend the user is signed out
      alert("লগ আউট হয়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
    }
  }, [clear]);

  return (
    <AuthContext.Provider
      value={{ user, loading, error, login, register, logout, updateProfile, reloadUser, clear }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
