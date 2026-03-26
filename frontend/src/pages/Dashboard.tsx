import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { Plus, FileText, LogOut, Users } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import type { Note } from "../types";

const Dashboard = () => {
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: notes, isLoading } = useQuery<Note[]>({
    queryKey: ["notes"],
    queryFn: async () => {
      const res = await api.get("/notes");
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/notes");
      return res.data;
    },
    onSuccess: (newNote) => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      navigate(`/note/${newNote._id}`);
    },
  });

  if (isLoading)
    return (
      <div className="flex justify-center p-10 font-bold">Yuklanmoqda...</div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="flex justify-between items-center max-w-6xl mx-auto mb-8">
        <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
          Mening Hujjatlarim
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-600 bg-white px-3 py-1 rounded-full shadow-sm text-sm border border-gray-200">
            {user?.name}
          </span>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-red-500 hover:text-red-700 transition-colors"
          >
            <LogOut size={18} /> Chiqish
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Yangi note qo'shish kartasi */}
        <button
          onClick={() => createMutation.mutate()}
          className="h-48 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-all bg-white shadow-sm"
        >
          <Plus size={48} />
          <span className="mt-2 font-medium">Yangi hujjat</span>
        </button>

        {/* Notelar ro'yxati */}
        {notes?.map((note) => (
          <div
            key={note._id}
            onClick={() => navigate(`/note/${note._id}`)}
            className="h-48 bg-white p-5 rounded-xl shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow relative group"
          >
            <FileText className="text-blue-500 mb-3" size={32} />
            <h3 className="font-bold text-gray-800 mb-2 truncate">
              {note.title || "Sarlavhasiz"}
            </h3>
            <p className="text-sm text-gray-500 line-clamp-3">
              {note.content || "Hali hech narsa yozilmagan..."}
            </p>
            {note.collaborators.length > 0 && (
              <div className="absolute bottom-4 right-4 text-gray-400">
                <Users size={16} />
              </div>
            )}
          </div>
        ))}
      </main>
    </div>
  );
};

export default Dashboard;
