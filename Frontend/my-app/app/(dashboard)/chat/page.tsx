"use client";

import { useEffect, useRef, useState } from "react";
import {
    Send,
    Search,
    MoreVertical,
    Phone,
    Video,
    LogOut,
} from "lucide-react";
import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

import Button from "@/components/Button";
import Input from "@/components/Input";

import { socket } from "@/lib/socket";

import { api } from "@/lib/api";

type MessageType = {
    senderId: string;
    receiverId: string;
    senderName?: string;
    receiverName?: string;
    message: string;
    createdAt?: Date;
    _id: string;
};

type User = {
    _id: string;
    fullName: string;
    email: string;
    username: string;
    isOnline: boolean;
    userId: string;
    lastMessageTime: string;
};


export default function ChatPage() {

    const [currentUser, setCurrentUser] = useState<User>();

    const [users, setUsers] = useState<User[]>([]);

    const [allusers, setAllUsers] = useState<User[]>([]);

    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const [message, setMessage] = useState("");

    const [messages, setMessages] = useState<MessageType[]>([]);

    const [typing, setTyping] = useState(false);

    const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    const router = useRouter();


    const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
    const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
    const [editText, setEditText] = useState("");
    const [showActionsId, setShowActionsId] = useState<string | null>(null);

    useEffect(() => {
        getProfile();
    }, []);

    useEffect(() => {
        if (currentUser?._id) {
            getUsers();
            getAllUserList();
        }
    }, [currentUser]);

    // merge live online status into chat list whenever onlineUsers changes
    useEffect(() => {
        setUsers((prev) =>
            prev.map((u) => ({
                ...u,
                isOnline: onlineUsers.includes(u.userId),
            }))
        );
    }, [onlineUsers]);


    useEffect(() => {
        const handleClickOutside = () => setShowActionsId(null);
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);

    const getProfile = async () => {
        try {
            const res = await api.get(
                "/users/login-profile"
            );
            setCurrentUser(res.user);
        } catch (error) {
            console.error(error);
        }
    };

    const getUsers = async () => {
        try {
            const res = await api.get(`/users/chat-list/${currentUser?._id}`);
            // setUsers(res.chats);

            setAllUsers(res.chats);

            if (res?.chats?.length) {
                setSelectedUser(res.chats[0]);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const getAllUserList = async () => {
        try {
            const res = await api.get(`/users/all-users`);
            setUsers(res.users);
        } catch (error) {
            console.error(error);
        }
    };

    const getMessages = async (
        senderId: string,
        receiverId: string
    ) => {
        try {
            const res = await api.get(
                `/users/messages/${senderId}/${receiverId}`
            );
            { console.log("MESSAGES", res); }
            setMessages(res.messages || []);

            await api.patch(
                "/users/mark-messages-as-read",
                {
                    senderId: receiverId,
                    receiverId: senderId,
                }
            );
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        console.log('USERS', users, currentUser);
        const filterData = users.filter((item) => item._id !== currentUser?._id);
        setUsers(filterData);
        setAllUsers(filterData);
        setSelectedUser(filterData[0]);
    }, [currentUser]);

    // EFFECT 1: connect socket once on mount, attach connection-level listeners
    useEffect(() => {
        console.log("=== SOCKET CONNECT EFFECT MOUNTED ===");

        socket.connect();
        console.log("socket.connect() called, socket.connected:", socket.connected);

        socket.on("connect", () => {
            console.log("✅ Socket Connected:", socket.id);
        });

        socket.on("connect_error", (err) => {
            console.log("❌ Socket connect_error:", err.message);
        });

        socket.on("disconnect", (reason) => {
            console.log("⚠️ Socket disconnected:", reason);
        });

        socket.on("get_online_users", (users: string[]) => {
            console.log("👥 Online users received:", users);
            setOnlineUsers(users);
        });

        socket.on("typing", () => {
            console.log("⌨️ typing event received -> true");
            setTyping(true);
        });

        socket.on("stop_typing", () => {
            console.log("⌨️ stop_typing event received -> false");
            setTyping(false);
        });

        return () => {
            console.log("=== SOCKET CONNECT EFFECT CLEANUP ===");
            socket.off("connect");
            socket.off("connect_error");
            socket.off("disconnect");
            socket.off("get_online_users");
            socket.off("typing");
            socket.off("stop_typing");
            socket.disconnect();
            console.log("Socket disconnected and listeners removed");
        };
    }, []);


    // EFFECT 2a: emit setup ONLY when currentUser._id is ready (runs once per login)
    useEffect(() => {
        if (!currentUser?._id) {
            console.log("Skipping setup — currentUser not ready yet");
            return;
        }
        console.log("Emitting 'setup' with currentUser._id:", currentUser._id);
        socket.emit("setup", currentUser._id);
    }, [currentUser?._id]);


    // EFFECT 2b: receive_message listener, re-attached when selectedUser changes
    useEffect(() => {
        const handleReceiveMessage = (newMessage: MessageType) => {
            console.log("📩 Received message:", newMessage);

            const selId = selectedUser?._id || selectedUser?.userId;
            console.log("selId:", selId, "senderId:", newMessage.senderId, "receiverId:", newMessage.receiverId);

            if (
                newMessage.senderId === selId ||
                newMessage.receiverId === selId
            ) {
                console.log("✅ Message matches selectedUser, adding");
                setMessages((prev) => [...prev, newMessage]);
            } else {
                console.log("❌ Message ignored, doesn't match selectedUser");
            }
        };

        socket.on("receive_message", handleReceiveMessage);

        return () => {
            socket.off("receive_message", handleReceiveMessage);
        };
    }, [selectedUser]);


    // EFFECT 3: fetch messages when both users are known
    useEffect(() => {
        console.log("=== GET MESSAGES EFFECT TRIGGERED ===");
        console.log("currentUser:", currentUser);
        console.log("selectedUser:", selectedUser);

        if (currentUser && selectedUser) {
            const targetId = selectedUser?.userId || selectedUser._id;
            console.log("Calling getMessages with:", currentUser._id, targetId);
            getMessages(currentUser._id, targetId);
        } else {
            console.log("Skipping getMessages — currentUser or selectedUser missing");
        }
    }, [currentUser, selectedUser]);


    const handleLogout = () => {
        Cookies.remove("token");
        router.push("/login");
    };

    const sendMessage = async () => {
        if (!message.trim()) return;

        if (
            !currentUser ||
            !selectedUser
        )
            return;

        try {
            const payload = {
                senderId: currentUser._id,
                receiverId: selectedUser.userId,
                message,
            };

            const res = await api.post(
                "/users/send-message",
                payload
            );

            const newMessage = {
                ...res.data,
                senderName:
                    currentUser.fullName,
                receiverName:
                    selectedUser.fullName,
            };

            socket.emit(
                "send_message",
                newMessage
            );

            setMessages((prev) => [
                ...prev,
                newMessage,
            ]);

            setMessage("");

            socket.emit(
                "stop_typing",
                selectedUser._id
            );
        } catch (error) {
            console.error(error);
        }
    };


    const deleteMessage = async (
        messageId: string
    ) => {
        try {
            await api.delete(
                `/users/message/${messageId}`
            );

            setMessages((prev) =>
                prev.filter(
                    (msg: any) =>
                        msg._id !== messageId
                )
            );
        } catch (error) {
            console.error(error);
        }
    };

    const updateMessage = async (
        messageId: string,
        updatedText: string
    ) => {
        try {
            const res = await api.put(
                `/users/message/${messageId}`,
                {
                    message:
                        updatedText,
                }
            );

            setMessages((prev) =>
                prev.map((msg: any) =>
                    msg._id === messageId
                        ? res.data
                        : msg
                )
            );
        } catch (error) {
            console.error(error);
        }
    };




    const handleEditClick = (msg: any) => {
        setEditingMessageId(msg._id);
        setEditText(msg.message);
        setActiveMenuId(null);
    };

    const handleEditSave = async (messageId: string) => {
        if (!editText.trim()) return;
        await updateMessage(messageId, editText.trim());
        setEditingMessageId(null);
        setEditText("");
    };

    const handleEditCancel = () => {
        setEditingMessageId(null);
        setEditText("");
    };

    const handleDeleteClick = async (messageId: string) => {
        await deleteMessage(messageId);
        setActiveMenuId(null);
    };


    const handleTyping = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {

        setMessage(e.target.value);

        socket.emit(
            "typing",
            selectedUser?._id
        );

        setTimeout(() => {

            socket.emit(
                "stop_typing",
                selectedUser?._id
            );

        }, 1000);
    };

    const searchOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.toLowerCase();
        const filtered = users.filter((item) => {
            return item.fullName.toLowerCase().includes(val)
        });
        // setAllUsers(filtered);
        { console.log("FILTERED", filtered, val) }
        (e.target.value) !== "" ? setAllUsers(filtered) : getUsers();
    }

    const formatMessageDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();

        const isToday =
            date.toDateString() === now.toDateString();

        const yesterday = new Date();
        yesterday.setDate(now.getDate() - 1);

        const isYesterday =
            date.toDateString() === yesterday.toDateString();

        if (isToday) {
            return date.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            });
        }

        if (isYesterday) {
            return "Yesterday";
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black flex overflow-hidden">

            {/* SIDEBAR */}

            <div className={` ${selectedUser ? "hidden md:flex" : "flex"} w-full md:w-[350px] border-r border-white/10 bg-white/5 backdrop-blur-xl flex-col `} >

                {/* HEADER */}

                <div className="p-4 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <h1 className="text-white text-xl md:text-2xl font-bold"> Chats </h1>
                        <button className="text-slate-400 hover:text-white transition">
                            <MoreVertical size={22} />
                        </button>
                    </div>

                    {/* SEARCH */}

                    <div className="mt-4 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input type="text" placeholder="Search chats..." onChange={(e) => searchOnChange(e)} className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-white outline-none focus:border-cyan-400" />
                    </div>
                </div>

                {/* USER LIST */}

                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                    {allusers?.map((item, index) => (<div key={index} className={` flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition cursor-pointer ${selectedUser?.userId === item.userId ? "bg-white/10" : ""} `} onClick={() => { setSelectedUser(item); if (currentUser?._id) { getMessages(currentUser._id, item.userId || item._id); } }} >
                        {/* AVATAR */}
                        <div className="relative">
                            <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center text-white font-bold"> {item?.fullName?.charAt(0)?.toUpperCase() || "U"}
                            </div>
                            {onlineUsers.includes(item._id) && (
                                <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border border-slate-900">
                                </div>)}
                        </div> {/* INFO */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="text-white font-semibold truncate"> {item?.fullName} </h3>
                                <span className="text-xs text-slate-500 whitespace-nowrap"> {formatMessageDate(item?.lastMessageTime)} </span>
                            </div>
                            <p className="text-sm text-slate-400 truncate"> {item?.isOnline ? "Online" : "Offline"} </p>
                        </div>
                    </div>
                    ))}
                </div>
            </div>

            {/* CHAT SECTION */}

            {selectedUser && (
                <div className="flex-1 flex flex-col w-full">

                    {/* TOP BAR */}
                    <div className="h-20 border-b border-white/10 bg-white/5 backdrop-blur-xl flex items-center justify-between px-4 md:px-6">
                        <div className="flex items-center gap-3">
                            {/* MOBILE BACK */}
                            <button onClick={() => setSelectedUser(null)} className="md:hidden text-white"> ← </button>
                            <div className="relative">
                                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center text-white font-bold">
                                    {selectedUser?.fullName?.charAt(0)?.toUpperCase() || "U"}
                                </div>
                                <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border border-slate-900"></div>
                            </div>
                            <div>
                                <h2 className="text-white font-semibold text-sm md:text-lg"> {selectedUser?.fullName} </h2>
                                <p className="text-green-400 text-xs md:text-sm"> {selectedUser && onlineUsers.includes(selectedUser.userId) ? "Online" : "Offline"} </p>
                            </div>
                        </div>
                        {/* ACTIONS */}
                        <div className="flex items-center gap-2 md:gap-4">
                            <button className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300">
                                <Phone size={16} />
                            </button>
                            <button className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300">
                                <Video size={16} />
                            </button>
                            <Button onClick={handleLogout} className="px-3 md:px-5 h-9 md:h-11 rounded-2xl flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white">
                                <LogOut size={16} />
                                <span className="hidden md:block"> Logout </span>
                            </Button>
                        </div>
                    </div>

                    {/* MESSAGES */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
                        {messages.map((msg, index) => {
                            const isOwn = msg.senderId === currentUser?._id;
                            const isEditing = editingMessageId === msg._id;
                            const isActive = showActionsId === msg._id;

                            return (
                                <div
                                    key={index}
                                    className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                                >
                                    <div className="group relative max-w-[85%] md:max-w-[75%]">
                                        <div
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (isOwn && !isEditing) {
                                                    setShowActionsId(isActive ? null : msg._id);
                                                }
                                            }}
                                            className={`px-4 py-3 rounded-3xl shadow-lg ${isOwn
                                                    ? "bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-br-md cursor-pointer"
                                                    : "bg-white/10 backdrop-blur-xl border border-white/10 text-slate-100 rounded-bl-md"
                                                }`}
                                        >
                                            <p className="text-xs mb-1 opacity-70">{msg.senderName}</p>

                                            {isEditing ? (
                                                <div className="flex flex-col gap-2">
                                                    <input
                                                        value={editText}
                                                        onChange={(e) => setEditText(e.target.value)}
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="text-sm bg-black/20 rounded-lg px-2 py-1 outline-none text-white"
                                                        autoFocus
                                                    />
                                                    <div className="flex gap-2 justify-end">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEditSave(msg._id);
                                                            }}
                                                            className="text-xs bg-green-500 px-2 py-1 rounded-lg"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEditCancel();
                                                            }}
                                                            className="text-xs bg-gray-500 px-2 py-1 rounded-lg"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-sm break-words">{msg.message}</p>
                                            )}

                                            <span className="text-[11px] opacity-70 mt-2 block text-right">
                                                {new Date(msg.createdAt || "").toLocaleTimeString([], {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </span>
                                        </div>

                                        {/* Edit/Delete icons */}
                                        {isOwn && !isEditing && (isActive || true) && (
                                            <div
                                                className={`flex gap-2 mt-1 justify-end transition-all duration-150 ${isActive
                                                        ? "opacity-100 max-h-10"
                                                        : "opacity-0 max-h-0 overflow-hidden md:group-hover:opacity-100 md:group-hover:max-h-10"
                                                    }`}
                                            >
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditClick(msg);
                                                        setShowActionsId(null);
                                                    }}
                                                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300"
                                                    title="Edit"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteClick(msg._id);
                                                        setShowActionsId(null);
                                                    }}
                                                    className="p-1.5 rounded-full bg-white/10 hover:bg-red-500/30 text-slate-300 hover:text-red-400"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* INPUT */}
                    <div className="p-3 md:p-5 border-t border-white/10 bg-white/5 backdrop-blur-xl">
                        <div className="flex items-center gap-3">
                            <div className="flex-1">
                                <Input
                                    type="text"
                                    value={message}
                                    onChange={handleTyping}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && message.trim()) {
                                            sendMessage();
                                        }
                                    }}
                                    className="rounded-2xl py-3 md:py-4"
                                />
                            </div>
                            <Button onClick={sendMessage} className="!w-12 !h-12 md:!w-14 md:!h-14 !p-0 rounded-2xl flex items-center justify-center">
                                <Send size={18} />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}




















// useEffect(() => {

//     socket.connect();
//     socket.on("connect", () => { console.log("Socket Connected:", socket.id); });

//     /*
//     USER ONLINE
//     */

//     socket.emit(
//         "setup",
//         currentUser?._id
//     );

//     /*
//     RECEIVE MESSAGE
//     */

//     socket.on(
//         "receive_message",
//         (newMessage: MessageType) => {
//             console.log("Received message:", newMessage);
//             if (
//                 newMessage.senderId ===
//                 (selectedUser?._id || selectedUser?.userId) ||
//                 newMessage.receiverId ===
//                 (selectedUser?._id || selectedUser?.userId)
//             ) {
//                 setMessages((prev) => [
//                     ...prev,
//                     newMessage,
//                 ]);
//             }
//         }
//     );

//     /*
//     ONLINE USERS
//     */

//     socket.on(
//         "get_online_users",
//         (users: string[]) => {

//             setOnlineUsers(users);
//         }
//     );

//     /*
//     TYPING
//     */

//     socket.on("typing", () => {

//         setTyping(true);
//     });

//     socket.on("stop_typing", () => {

//         setTyping(false);
//     });

//     /*
//     CLEANUP
//     */

//     return () => {

//         socket.off("receive_message");

//         socket.off("get_online_users");

//         socket.off("typing");

//         socket.off("stop_typing");

//         socket.disconnect();
//     };

// }, []);

// useEffect(() => {
//     if (
//         currentUser &&
//         selectedUser
//     ) {
//         getMessages(
//             currentUser._id,
//             selectedUser?.userId || selectedUser._id
//         );
//     }
// }, [currentUser, selectedUser]); 