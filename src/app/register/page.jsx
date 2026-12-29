
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Card,
  CardHeader,
  CardContent as CardBody,
  Input,
  Button,
  Label,
} from "@heroui/react";

import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaImage,
  FaGoogle,
} from "react-icons/fa";

import Logo from "@/components/Logo";
import { useForm } from "react-hook-form";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      image: "",
      password: "",
      role: "attendee",
    },
  });

  const onSubmit = async (formData) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const { data, error } = await authClient.signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        image: formData.image.trim() || undefined,
        role: formData.role,
      });

      if (error) {
        setServerError(
          error.message || "Registration failed. Please try again."
        );
        return;
      }

      if (data) {
        setSuccessMessage("Account created successfully!");

        router.push("/");
        router.refresh();
      }
    } catch (error) {
      console.error("Registration Error:", error);

      setServerError(
        error.message || "Something went wrong. Please try again."
      );
    }
  };

  return (
    <div>
      <Card className="w-full max-w-lg border border-white/5 bg-slate-950/70 backdrop-blur-xl shadow-2xl p-4 mx-auto mt-10">
        <CardHeader className="flex flex-col gap-1 items-center pb-6 text-center">
          <Logo />

          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-pink-500 bg-clip-text text-transparent">
            Create an Account
          </h1>

          <p className="text-slate-400 text-sm mt-1">
            Join Ticketo to book premium events or host your own organization.
          </p>
        </CardHeader>

        <CardBody className="gap-4">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 w-full"
            noValidate
          >
            {/* Server Messages */}
            {serverError && (
              <p className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">
                {serverError}
              </p>
            )}

            {successMessage && (
              <p className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-3 text-sm">
                {successMessage}
              </p>
            )}

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>

              <Input
                {...register("name", {
                  required: "Name is required",
                })}
                id="name"
                placeholder="John Doe"
                startContent={<FaUser className="text-slate-400 text-sm" />}
                className="w-full bg-slate-900/50 border-white/10"
              />

              {errors.name && (
                <p className="text-red-400 text-xs">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>

              <Input
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: "Enter a valid email address",
                  },
                })}
                id="email"
                type="email"
                placeholder="john@example.com"
                startContent={<FaEnvelope className="text-slate-400 text-sm" />}
                className="w-full bg-slate-900/50 border-white/10"
              />

              {errors.email && (
                <p className="text-red-400 text-xs">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Profile Image */}
            <div className="space-y-2">
              <Label htmlFor="image">Profile Image URL</Label>

              <Input
                {...register("image", {
                  validate: (value) =>
                    !value ||
                    /^https?:\/\/.+/i.test(value) ||
                    "Enter a valid image URL",
                })}
                id="image"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                startContent={<FaImage className="text-slate-400 text-sm" />}
                className="w-full bg-slate-900/50 border-white/10"
              />

              {errors.image && (
                <p className="text-red-400 text-xs">
                  {errors.image.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>

              <Input
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters",
                  },
                })}
                id="password"
                type="password"
                placeholder="Enter password"
                startContent={<FaLock className="text-slate-400 text-sm" />}
                className="w-full bg-slate-900/50 border-white/10"
              />

              {errors.password && (
                <p className="text-red-400 text-xs">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Role */}
            <div className="space-y-2">
              <Label htmlFor="role">Select Role</Label>

              <select
                id="role"
                {...register("role", {
                  required: "Role is required",
                  validate: (value) =>
                    ["attendee", "organizer"].includes(value) ||
                    "Invalid role",
                })}
                className="w-full h-11 rounded-xl bg-slate-900 border border-white/10 px-3 text-white text-sm outline-none focus:border-pink-500"
              >
                <option value="attendee">
                  Attendee (Browse & Book Tickets)
                </option>

                <option value="organizer">
                  Organizer (Create & Host Events)
                </option>
              </select>

              {errors.role && (
                <p className="text-red-400 text-xs">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              isDisabled={isSubmitting}
              className="w-full bg-gradient-to-r from-pink-500 to-indigo-600 text-white font-bold h-12 shadow-lg shadow-pink-500/10"
              radius="lg"
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <div className="flex items-center my-4">
            <div className="flex-grow border-t border-white/5" />
            <span className="mx-4 text-xs text-slate-500 font-semibold uppercase">
              Or Sign Up With
            </span>
            <div className="flex-grow border-t border-white/5" />
          </div>

          <Button
            variant="bordered"
            className="w-full border-white/10 hover:bg-white/5 text-white font-semibold h-11"
            radius="lg"
            startContent={<FaGoogle className="text-pink-500" />}
          >
            Google OAuth
          </Button>

          <p className="text-center text-sm text-slate-400 mt-6">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-pink-500 hover:text-pink-400 font-semibold hover:underline"
            >
              Log In
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
