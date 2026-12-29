
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function OrganizationForm() {
  const { data: session, isPending } = authClient.useSession();

  const [formData, setFormData] = useState({
    organizationName: "",
    organizationLogo: "",
    organizationWebsite: "",
    description: "",
  });

  const [organizationId, setOrganizationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const organizerEmail = session?.user?.email;

  // Load existing organization from MongoDB
  useEffect(() => {
    if (isPending || !organizerEmail) return;

    const fetchOrganization = async () => {
      setFetching(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/api/organization/${encodeURIComponent(
            organizerEmail
          )}`
        );

        if (!response.ok) {
          throw new Error("Failed to load organization profile.");
        }

        const result = await response.json();

        if (result) {
          setOrganizationId(result._id);

          setFormData({
            organizationName: result.organizationName || "",
            organizationLogo: result.logo || "",
            organizationWebsite: result.website || "",
            description: result.description || "",
          });
        } else {
          setOrganizationId(null);
        }
      } catch (err) {
        console.error("Organization Load Error:", err);
        setError(err.message || "Failed to load organization.");
      } finally {
        setFetching(false);
      }
    };

    fetchOrganization();
  }, [isPending, organizerEmail]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create or update organization
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (!organizerEmail) {
        throw new Error("Please login before saving an organization.");
      }

      const organizationData = {
        organizationName: formData.organizationName,
        logo: formData.organizationLogo,
        website: formData.organizationWebsite,
        description: formData.description,
        organizerEmail,
      };

      // Existing organization হলে PATCH, না থাকলে POST
      const isUpdating = Boolean(organizationId);

      const url = isUpdating
        ? `${API_URL}/api/organizations/${organizationId}`
        : `${API_URL}/api/organizations`;

      const response = await fetch(url, {
        method: isUpdating ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(organizationData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to save organization."
        );
      }

      // First-time creation: save MongoDB insertedId
      if (!isUpdating && result.insertedId) {
        setOrganizationId(result.insertedId);
      }

      setMessage(
        isUpdating
          ? "Organization profile updated successfully!"
          : "Organization profile created successfully!"
      );

      console.log("Organization Saved:", result);
    } catch (err) {
      console.error("Organization Save Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (isPending || fetching) {
    return (
      <div className="p-10 text-center text-slate-400">
        Loading organization profile...
      </div>
    );
  }

  if (!organizerEmail) {
    return (
      <div className="p-10 text-center text-red-400">
        Please login to manage your organization.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080b16] px-5 py-8 text-white sm:px-8 lg:px-10">

      {/* Heading */}
      <div className="mb-12 border-b border-white/5 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          My Organization Profile
        </h1>

        <p className="mt-2 text-base text-slate-400">
          Update organization logos, profiles, websites, and descriptions.
        </p>
      </div>

      {/* Form Card */}
      <div className="w-full rounded-3xl border border-white/10 bg-[#0d1120]/80 shadow-2xl backdrop-blur-xl">

        <div className="border-b border-white/5 px-7 py-10 sm:px-10">
          <h2 className="text-2xl font-bold sm:text-3xl">
            {organizationId
              ? "Update Organization Profile"
              : "Create Organization Profile"}
          </h2>

          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            You must create an organization profile before adding events.
          </p>
        </div>

        <div className="p-7 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-7">

            {/* Organization Name */}
            <div className="space-y-3">
              <label
                htmlFor="organizationName"
                className="block font-semibold text-slate-300"
              >
                Organization Name
              </label>

              <input
                id="organizationName"
                name="organizationName"
                value={formData.organizationName}
                onChange={handleChange}
                placeholder="Enter organization title"
                required
                className="h-14 w-full rounded-xl bg-[#10182b] px-5 text-white outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-pink-500/30"
              />
            </div>

            {/* Organization Logo */}
            <div className="space-y-3">
              <label
                htmlFor="organizationLogo"
                className="block font-semibold text-slate-300"
              >
                Organization Logo
              </label>

              <input
                id="organizationLogo"
                name="organizationLogo"
                type="url"
                value={formData.organizationLogo}
                onChange={handleChange}
                placeholder="https://example.com/logo.png"
                required
                className="h-14 w-full rounded-xl bg-[#10182b] px-5 text-white outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-pink-500/30"
              />
            </div>

            {/* Organization Website */}
            <div className="space-y-3">
              <label
                htmlFor="organizationWebsite"
                className="block font-semibold text-slate-300"
              >
                Organization Website
              </label>

              <input
                id="organizationWebsite"
                name="organizationWebsite"
                type="url"
                value={formData.organizationWebsite}
                onChange={handleChange}
                placeholder="https://example.com"
                required
                className="h-14 w-full rounded-xl bg-[#10182b] px-5 text-white outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-pink-500/30"
              />
            </div>

            {/* Description */}
            <div className="space-y-3">
              <label
                htmlFor="description"
                className="block font-semibold text-slate-300"
              >
                Description
              </label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write brief history and vision details..."
                rows={5}
                required
                className="min-h-32 w-full rounded-2xl border border-white/10 bg-[#10182b] px-5 py-5 text-white outline-none placeholder:text-slate-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20"
              />
            </div>

            {/* Success Message */}
            {message && (
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                {message}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="h-12 rounded-xl bg-indigo-600 px-8 font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : organizationId
                ? "Update Organization"
                : "Save Organization"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}
