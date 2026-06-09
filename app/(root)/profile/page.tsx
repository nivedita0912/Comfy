"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useContext";
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form } from "lucide-react";
const NAV_ITEMS = [
    { label: "Dashboard", push: "dashboard", icon: "⊞", key: "dashboard" },
    { label: "Projects", push: "dashboard", icon: "◫", key: "projects" },
    { label: "Profile", push: "profile", icon: "◯", key: "profile" },
];

export default function Profile() {
    const [activeNav, setActiveNav] = useState("profile");
    const [From, setFrom] = useState({
        descprtion: "",
        username: "",
    });
    const Route = useRouter();
    const { userDetails, setUserDetails } = useAuth();
    function handleOnClick(target: string, push: string) {
        setActiveNav(target);
        console.log(userDetails);
        Route.push(push);
    }
    async function handleLogOut() {
        setUserDetails(null);
        localStorage.removeItem("userDetails");
        await fetch("/api/logout", {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Form),
        });
        Route.push("/");
    }
    const handleOnClickForm = (target: HTMLInputElement) => {
        setFrom((prev) => ({
            ...prev,
            [target.name]: target.value,
        }));
    };

  async function OnSubmit() {
    try {
        const response = await fetch("/api/user", {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(From),
        });
        const data = await response.json();
        if (data.success) {
            setUserDetails(data);
        }
    } catch (err) {
        console.error("Failed to update profile:", err);
    }
}
    if (!userDetails) {
        Route.push("/#Login");
    }
    return (
        <div
            className="relative flex h-screen w-full overflow-hidden"
            style={{ background: "#0a0a0f", fontFamily: "inherit" }}
        >
            {/* ── Aurora blobs ── */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-20 -top-16 h-96 w-96 rounded-full opacity-50"
                    style={{ background: "#0e4a7a", filter: "blur(90px)" }} />
                <div className="absolute left-48 top-14 h-110 w-110 rounded-full opacity-50"
                    style={{ background: "#0d6b5e", filter: "blur(90px)" }} />
                <div className="absolute bottom-0 left-24 h-80 w-80 rounded-full opacity-45"
                    style={{ background: "#3a1a6e", filter: "blur(80px)" }} />
                <div className="absolute -right-16 bottom-20 h-72 w-72 rounded-full opacity-40"
                    style={{ background: "#1a3a6e", filter: "blur(80px)" }} />
            </div>



            {/* ── Body (below topbar ~72px) ── */}
            <div className="relative z-10 flex w-full pt-18 mb-10">

                {/* ── Sidebar ── */}
                <nav
                    className="flex h-[calc(100vh-72px)] w-52 shrink-0 flex-col py-4"
                    style={{
                        background: "rgba(12,12,22,0.55)",
                        backdropFilter: "blur(12px)",
                        borderRight: "1px solid rgba(255,255,255,0.07)",
                    }}
                >
                    <div className="flex flex-1 flex-col gap-0.5 px-2">
                        {NAV_ITEMS.map((item) => (
                            <button
                                key={item.key}
                                onClick={() => handleOnClick(item.key, item.push)}
                                className={cn(
                                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
                                    activeNav === item.key
                                        ? "font-medium"
                                        : "text-white/45 hover:bg-white/5 hover:text-white/80"
                                )}
                                style={
                                    activeNav === item.key
                                        ? {
                                            color: "#00e5ff",
                                            background: "rgba(0,229,255,0.07)",
                                            borderLeft: "2px solid #00e5ff",
                                        }
                                        : { borderLeft: "2px solid transparent" }
                                }
                            >
                                <span className="text-base">{item.icon}</span>
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <div
                        className="mx-3 mb-2 mt-2 h-px"
                        style={{ background: "rgba(255,255,255,0.07)" }}
                    />
                    <div className="px-2">
                        <button
                            onClick={handleLogOut}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400/60 transition-all hover:bg-red-500/10 hover:text-red-400"
                            style={{ borderLeft: "2px solid transparent" }}
                        >
                            <span>⏻</span> Log out
                        </button>
                    </div>
                </nav>

                {/* ── Main content ── */}
                <div className="flex flex-1 flex-col overflow-hidden">

                    {/* Profile header */}
                    <div
                        className="shrink-0 px-7 pb-0 pt-6"
                        style={{
                            background: "rgba(15,15,28,0.6)",
                            backdropFilter: "blur(12px)",
                            borderBottom: "1px solid rgba(255,255,255,0.07)",
                        }}
                    >
                        {/* Avatar + name row */}
                        <div className="mb-4 flex items-end justify-between">
                            <div className="flex items-center gap-4">
                                {/* Avatar */}
                                <div
                                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-semibold"
                                    style={{
                                        background: "linear-gradient(135deg,rgba(0,229,255,0.2),rgba(123,79,255,0.2))",
                                        border: "2px solid rgba(0,229,255,0.4)",
                                        color: "#00e5ff",
                                    }}
                                ><img
                                        src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${userDetails?.username ?? "default"}`}
                                        alt="avatar"
                                        className="h-10 w-10 rounded-full"
                                    />

                                </div>
                                <div>
                                    <h1 className="text-lg font-semibold text-white">{userDetails?.username}</h1>
                                    <p className="mt-0.5 text-xs text-white/40">
                                        {userDetails?.id}
                                    </p>
                                    {/* Tags */}
                                    <div className="mt-2 flex gap-2">
                                        <span
                                            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                                            style={{
                                                background: "rgba(0,229,255,0.1)",
                                                color: "#00e5ff",
                                                border: "1px solid rgba(0,229,255,0.25)",
                                            }}
                                        >
                                            {userDetails?.role}
                                        </span>
                                        <span
                                            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                                            style={{
                                                background: "rgba(123,79,255,0.15)",
                                                color: "#b07bff",
                                                border: "1px solid rgba(123,79,255,0.3)",
                                            }}
                                        >
                                            {userDetails?.Description}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Edit button */}
                            <Dialog>
                                <form>
                                    <DialogTrigger asChild>
                                        <Button variant="outline">✎ Edit profile</Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-sm">
                                        <DialogHeader>
                                            <DialogTitle className="text-2xl font-bold">Update your profile</DialogTitle>
                                            <DialogDescription>
                                                Make changes to your profile here. Click save when you&apos;re
                                                done.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <FieldGroup>

                                            <Field>
                                                <Label htmlFor="username">Username</Label>
                                                <Input onChange={(e) => { handleOnClickForm(e.target) }} id="username" name="username" />
                                            </Field>

                                            <Field>
                                                <Label htmlFor="description">Description</Label>
                                                <Input onChange={(e) => { handleOnClickForm(e.target) }} id="description" name="description" />
                                            </Field>
                                            <Field>
                                                <Label htmlFor="Oldpassword">Old Password</Label>
                                                <Input onChange={(e) => { handleOnClickForm(e.target) }} id="Oldpassword" name="Oldpassword" />
                                            </Field>
                                            <Field>
                                                <Label htmlFor="NewPassword">New Password</Label>
                                                <Input onChange={(e) => { handleOnClickForm(e.target) }} id="newPassword" name="newPassword" />
                                            </Field>
                                        </FieldGroup>
                                        <DialogFooter>
                                            <div className="flex gap-2">
                                                <DialogClose asChild>
                                                    <Button variant="outline">Cancel</Button>
                                                </DialogClose>
                                                <Button onClick={OnSubmit} type="submit">Save changes</Button>
                                            </div>

                                        </DialogFooter>
                                    </DialogContent>
                                </form>
                            </Dialog>
                        </div>
                    </div>


                    <div>

                    </div>

                </div>
            </div>
        </div >
    );
}
