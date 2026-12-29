import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usersAPI } from "../services/api";
import ActionForm from "./ActionForm";

export default function AccountSettings() {
  const { clear } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <section className="bg-white rounded-lg shadow-md p-8 mt-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">পাসওয়ার্ড বদলান</h2>
        <ActionForm
          fields={[
            { name: "currentPassword", type: "password", label: "বর্তমান পাসওয়ার্ড", autoComplete: "current-password" },
            { name: "password", type: "password", label: "নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)", minLength: 8, autoComplete: "new-password" },
          ]}
          button="পাসওয়ার্ড বদলান"
          onSubmit={async (data) => {
            await usersAPI.changePassword(data);
            return "পাসওয়ার্ড বদলানো হয়েছে। অন্য সব ডিভাইস থেকে লগ আউট হয়েছে।";
          }}
        />
      </section>
      <section className="bg-white rounded-lg shadow-md p-8 mt-6 space-y-4 border border-red-200">
        <h2 className="text-lg font-semibold text-gray-900">অ্যাকাউন্ট মুছুন</h2>
        <p className="text-sm text-gray-700">আপনার সব লেখা, মন্তব্য ও তথ্য মুছে যাবে। এগুলো আর ফেরত আনা যাবে না।</p>
        <ActionForm
          danger
          fields={[{ name: "password", type: "password", label: "নিশ্চিত করতে পাসওয়ার্ড দিন", autoComplete: "current-password" }]}
          button="চিরতরে মুছুন"
          onSubmit={async ({ password }) => {
            if (!confirm("শেষবার জিজ্ঞাসা: অ্যাকাউন্ট ও সব লেখা মুছে ফেলবেন?")) return null;
            await usersAPI.deleteAccount(password);
            clear();
            navigate("/");
          }}
        />
      </section>
    </>
  );
}
