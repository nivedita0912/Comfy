"use client";
import { Button } from "@/components/ui/button";
import {
  Card, CardContent, CardDescription,
  CardFooter, CardHeader, CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useContext";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface FormData {
  username: string;
  password: string;
  email: string;
}

export default function SignUp() {
  const { userDetails, setUserDetails } = useAuth();
  const router = useRouter();
  const [formdata, setformdata] = useState<FormData>({
    username: "",
    password: "",
    email: "",
  });

  useEffect(() => {
    console.log("userDetails updated:", userDetails);
  }, [userDetails]);

  function handleOnChange(target: HTMLInputElement) {
    setformdata((prev) => ({
      ...prev,
      [target.id]: target.value,
    }));
  }

  async function handleSignUp() {
    const response = await fetch("http://localhost:8080/api/signin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formdata),
    });

    if (!response.ok) {
      console.error("Signup failed:", await response.text());
      return;
    }

    const user = await response.json();
    if (user) {
      
        localStorage.setItem("token",user.Token)
      setUserDetails(user);
      router.push("/");
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
      <div className="absolute top-10 left-10 w-72 h-72 bg-violet-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-indigo-500/20 blur-3xl rounded-full" />

      <Card className="relative z-10 w-full max-w-md border border-violet-400/20 bg-white/10 backdrop-blur-xl shadow-2xl rounded-3xl text-white">
        <CardHeader className="space-y-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="text-violet-400 w-7 h-7" />
            <h1 className="text-3xl font-extrabold bg-linear-to-r from-violet-400 to-indigo-300 bg-clip-text text-transparent">
              Comfy
            </h1>
          </div>
          <div>
            <CardTitle className="text-3xl font-bold leading-tight">
              Create Your Account
            </CardTitle>
            <CardDescription className="text-gray-300 mt-2 text-sm">
              Start building AI-powered experiences with Comfy
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-200">Username</Label>
              <Input
                id="username"
                type="text"
                onChange={(e) => handleOnChange(e.target)}
                placeholder="John Doe"
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus-visible:ring-violet-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-200">Email</Label>
              <Input
                id="email"
                type="email"
                onChange={(e) => handleOnChange(e.target)}
                placeholder="m@example.com"
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus-visible:ring-violet-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-200">Password</Label>
              <Input
                id="password"
                type="password"
                onChange={(e) => handleOnChange(e.target)}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus-visible:ring-violet-500"
              />
            </div>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 border-t border-white/10 bg-white/5 backdrop-blur-xl p-6 rounded-b-3xl">
          <Button
            onClick={handleSignUp}
            className="w-full bg-linear-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white font-semibold rounded-xl py-5 shadow-lg shadow-violet-900/30"
          >
            Create Account
          </Button>

          <Button
            variant="outline"
            className="w-full border border-white/20 bg-white/10 text-white hover:bg-white/15 rounded-xl py-5 backdrop-blur-md"
          >
            Continue with Google
          </Button>

          <p className="text-sm text-gray-300 mt-2">
            Already have an account?{" "}
            <span className="text-violet-300 hover:text-violet-200 cursor-pointer">
              <Link href="/#login">Login</Link>
            </span>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}