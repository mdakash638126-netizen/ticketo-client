
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  FaUser,
  FaEnvelope,
  FaCamera,
  FaEdit,
  FaShieldAlt,
  FaSave,
  FaTimes,
} from "react-icons/fa";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || "");
    }
  }, [user?.name, user?.image]);

  const handleEdit = () => {
    setName(user.name || "");
    setImage(user.image || "");
    setMessage("");
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(user.name || "");
    setImage(user.image || "");
    setIsEditing(false);
    setMessage("");
    setError("");
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (
      image.trim() &&
      !/^https?:\/\/\S+$/i.test(image.trim())
    ) {
      setError("Please enter a valid image URL.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const { error: updateError } = await authClient.updateUser({
        name: name.trim(),
        image: image.trim() || "",
      });

      if (updateError) {
        throw new Error(updateError.message || "Profile update failed.");
      }

      setMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-purple-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6 text-white">
        Please login to view your profile.
      </div>
    );
  }

  const displayName = user.name || "User";
  const profileImage = user.image;

  return (
    <div className="min-h-screen space-y-6 bg-[#0B1120] p-4 text-white md:p-8">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">
          My Profile
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          Manage your personal information and account details.
        </p>
      </div>

      {/* Messages */}
      {message && (
        <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Profile Card */}
      <div className="rounded-2xl border border-white/10 bg-[#151E30] p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row">

          <div className="relative">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="h-24 w-24 rounded-full border-4 border-purple-500 object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-pink-500 text-3xl font-bold">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="absolute bottom-0 right-0 rounded-full bg-pink-500 p-2 text-white">
              <FaCamera size={13} />
            </div>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-2xl font-bold">
              {displayName}
            </h2>

            <p className="mt-1 break-all text-sm text-gray-400">
              {user.email}
            </p>

            <span className="mt-3 inline-block rounded-full bg-purple-500/15 px-4 py-1 text-xs font-semibold capitalize text-purple-400">
              {user.role || "attendee"}
            </span>
          </div>

          {!isEditing && (
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-500 px-5 py-2.5 font-medium transition hover:opacity-90"
            >
              <FaEdit />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Personal Information */}
      <div className="rounded-2xl border border-white/10 bg-[#151E30] p-6">

        <h2 className="mb-6 text-lg font-bold">
          Personal Information
        </h2>

        <div className="grid gap-5 md:grid-cols-2">

          {/* Full Name */}
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Full Name
            </label>

            {isEditing ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-white/10 bg-[#0B1120] px-4 py-3 text-white outline-none focus:border-purple-500"
              />
            ) : (
              <div className="flex items-center gap-3 rounded-lg bg-[#0B1120] p-4">
                <FaUser className="text-purple-400" />
                <span>{displayName}</span>
              </div>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-lg bg-[#0B1120] p-4">
              <FaEnvelope className="shrink-0 text-purple-400" />
              <span className="break-all">{user.email}</span>
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Account Role
            </label>

            <div className="flex items-center gap-3 rounded-lg bg-[#0B1120] p-4">
              <FaShieldAlt className="text-purple-400" />
              <span className="capitalize">
                {user.role || "attendee"}
              </span>
            </div>
          </div>

          {/* Profile Image URL */}
          {isEditing && (
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Profile Image URL
              </label>

              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full rounded-lg border border-white/10 bg-[#0B1120] px-4 py-3 text-white outline-none focus:border-purple-500"
              />
            </div>
          )}

        </div>

        {/* Edit Actions */}
        {isEditing && (
          <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">

            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-500 px-6 py-2.5 font-semibold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave />
                  Save Changes
                </>
              )}
            </button>

            <button
              onClick={handleCancel}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0B1120] px-6 py-2.5 font-semibold text-gray-300 transition hover:bg-white/5"
            >
              <FaTimes />
              Cancel
            </button>

          </div>
        )}

      </div>

    </div>
  );
}
