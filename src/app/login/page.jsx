
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Card,
  CardHeader,
  CardContent as CardBody,
  Input,
  Button,
  Label,
} from "@heroui/react";

import { authClient } from "@/lib/auth-client";
import Logo from "@/components/Logo";

const LoginPage = () => {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { data, error: loginError } =
        await authClient.signIn.email({
          email,
          password,
          callbackURL: "/",
        });

      if (loginError) {
        setError(loginError.message || "Invalid email or password.");
        return;
      }

      const role = data?.user?.role;

      if (role === "admin") {
        router.push("/dashboard/admin");
      } else if (role === "organizer") {
        router.push("/dashboard/organizer");
      } else {
        router.push("/dashboard/attendee");
      }

      router.refresh();
    } catch (err) {
      console.error("Login Error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md border border-white/5 bg-slate-950/70 backdrop-blur-xl shadow-2xl p-4 mx-auto mt-10">
      <CardHeader className="flex flex-col gap-1 items-center pb-6 text-center">
        <Logo />

        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-pink-500 bg-clip-text text-transparent">
          Welcome Back
        </h1>

        <p className="text-slate-400 text-sm mt-1">
          Access your Ticketo account and purchase event tickets.
        </p>
      </CardHeader>

      <CardBody className="gap-4">
        <form onSubmit={handleLogin} className="space-y-4 w-full">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>

            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-900/50 border-white/10 hover:border-pink-500/50 focus-within:!border-pink-500"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>

            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-900/50 border-white/10 hover:border-pink-500/50 focus-within:!border-pink-500"
              required
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm" role="alert">
              {error}
            </p>
          )}

          <Button
            type="submit"
            isDisabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-indigo-600 text-white font-bold h-12 shadow-lg shadow-pink-500/10 hover:shadow-pink-500/20"
            radius="lg"
          >
            {loading ? "Signing In..." : "Sign In"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="text-pink-500 hover:text-pink-400 font-semibold hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </CardBody>
    </Card>
  );
};

export default LoginPage;
