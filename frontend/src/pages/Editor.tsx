import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import {
  ChevronLeft,
  Share2,
  Users,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuthStore } from "../store/useAuthStore";
import type { Note, User } from "../types";

let socket: Socket;

const Editor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [note, setNote] = useState<Note | null>(null);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [activeUsers, setActiveUsers] = useState<User[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 1. Ma'lumotlarni yuklash
  const fetchNote = useCallback(async () => {
    try {
      const res = await api.get(`/notes/${id}`);
      setNote(res.data);
      setContent(res.data.content);
      setTitle(res.data.title);
    } catch (err) {
      toast.error("Hujjat topilmadi!");
      navigate("/");
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchNote();

    socket = io("http://localhost:5000");

    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("join-note", { noteId: id, user });
    });

    socket.on("disconnect", () => setIsConnected(false));

    socket.on("note-updated", (newContent: string) => setContent(newContent));
    socket.on("title-updated", (newTitle: string) => setTitle(newTitle));

    socket.on("user-joined", (newUser: User) => {
      toast.info(`${newUser.name} qo'shildi`, { autoClose: 2000 });
      setActiveUsers((prev) => {
        if (
          prev.find(
            (u) =>
              (u as any)._id === (newUser as any)._id || u.id === newUser.id,
          )
        )
          return prev;
        return [...prev, newUser];
      });
    });

    socket.on("user-left", (leftUser: User) => {
      if (leftUser) {
        const leftId = (leftUser as any)._id || leftUser.id;
        setActiveUsers((prev) =>
          prev.filter((u) => ((u as any)._id || u.id) !== leftId),
        );
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id, user, fetchNote]);

  useEffect(() => {
    if (!note) return;

    const delayDebounceFn = setTimeout(async () => {
      if (content !== note.content || title !== note.title) {
        setIsSaving(true);
        try {
          await api.put(`/notes/${id}`, { content, title });
          setIsSaving(false);
        } catch (err) {
          setIsSaving(false);
        }
      }
    }, 2000);

    return () => clearTimeout(delayDebounceFn);
  }, [content, title, id, note]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setContent(value);
    socket.emit("edit-note", { noteId: id, content: value });
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTitle(value);
    socket.emit("update-title", { noteId: id, title: value });
  };

  const handleShare = async () => {
    const email = prompt("Foydalanuvchi emailini kiriting:");
    if (!email) return;
    try {
      await api.post(`/notes/${id}/share`, { email });
      toast.success("Muvaffaqiyatli qo'shildi!");
      fetchNote();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Xatolik yuz berdi");
    }
  };

  const removeUser = async (collaboratorId: string) => {
    if (!window.confirm("Hamkorni o'chirmoqchimisiz?")) return;

    try {
      await api.delete(`/notes/${id}/collaborators/${collaboratorId}`);
      toast.success("Foydalanuvchi o'chirildi");
      fetchNote();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "O'chirishda xatolik");
    }
  };

  const getUserColor = (name: string) => {
    const colors = [
      "bg-indigo-500",
      "bg-emerald-500",
      "bg-rose-500",
      "bg-amber-500",
      "bg-purple-500",
    ];
    const index = name.length % colors.length;
    return colors[index];
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <header className="h-16 border-b flex items-center justify-between px-6 bg-gray-50 sticky top-0 z-10">
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={() => navigate("/")}
            className="p-2 hover:bg-gray-200 rounded-full"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="flex flex-col flex-1 max-w-md">
            <input
              value={title}
              onChange={handleTitleChange}
              className="font-bold text-xl bg-transparent border-none focus:outline-none"
            />
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
              {isConnected ? (
                <span className="text-green-500 flex items-center gap-1">
                  <Wifi size={12} /> Online
                </span>
              ) : (
                <span className="text-red-500 flex items-center gap-1">
                  <WifiOff size={12} /> Offline
                </span>
              )}
              {isSaving && (
                <span className="text-blue-500 animate-pulse italic">
                  Saqlanmoqda...
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex -space-x-2">
            {activeUsers.map((u, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-full border-2 border-white ${getUserColor(u.name)} flex items-center justify-center text-white text-xs font-bold`}
                title={u.name}
              >
                {u.name.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
          <div className="h-8 w-px bg-gray-300" />
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm"
          >
            <Share2 size={18} /> Ulashish
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 p-8 md:p-12 overflow-y-auto bg-white">
          <div className="max-w-4xl mx-auto min-h-[80vh]">
            <textarea
              ref={textareaRef}
              className="w-full h-full text-lg leading-relaxed resize-none focus:outline-none border-none p-4"
              value={content}
              onChange={handleContentChange}
              placeholder="Yozishni boshlang..."
            />
          </div>
        </main>

        <aside className="w-64 border-l bg-gray-50 p-6 hidden lg:block overflow-y-auto">
          <div className="flex items-center gap-2 mb-6 text-gray-700 border-b pb-2 font-bold text-sm uppercase">
            <Users size={18} /> Hamkorlar
          </div>
          <div className="space-y-4">
            {note?.collaborators.map((collab: any) => (
              <div
                key={collab._id}
                className="flex items-center justify-between group"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${getUserColor(collab.name)}`}
                  >
                    {collab.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-700 truncate w-32">
                    {collab.name}
                  </span>
                </div>
                {/* OWNER TEKSHIRUVI (Tuzatildi) */}
                {((note.owner as any)?._id || note.owner) === user?.id && (
                  <button
                    onClick={() => removeUser(collab._id)}
                    className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Editor;
