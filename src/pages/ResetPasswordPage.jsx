import { useState } from "react";
import { Link } from "react-router-dom";
import ActionForm from "../components/ActionForm";
import AuthCard from "../components/AuthCard";
import { useAuth } from "../context/AuthContext";
import { usersAPI } from "../services/api";

export default function ResetPasswordPage() {
  const { clear } = useAuth();
  const [done, setDone] = useState(false);
  return (
    <AuthCard title="নতুন পাসওয়ার্ড">
      {done ? (
        <p role="status" className="text-gray-700">
          পাসওয়ার্ড বদলানো হয়েছে। <Link to="/login" className="text-blue-700 underline">এখন লগইন করুন</Link>
        </p>
      ) : (
        <ActionForm
          fields={[{ name: "password", type: "password", label: "নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)", minLength: 8, autoComplete: "new-password" }]}
          button="পাসওয়ার্ড বদলান"
          onSubmit={async ({ password }) => {
            await usersAPI.resetPassword(window.location.hash.slice(1), password);
            clear(); // every device was signed out, this one too
            setDone(true);
          }}
        />
      )}
      <Link to="/forgot-password" className="block text-sm text-blue-700 underline">নতুন লিংক নিন</Link>
    </AuthCard>
  );
}
