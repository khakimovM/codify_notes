import Note from "../models/Note.js";

export const createNote = async (userId, title) => {
  return await Note.create({ owner: userId, title });
};

export const updateNoteContent = async (noteId, content) => {
  const note = await Note.findById(noteId);
  if (!note) throw new Error("Note not found");

  note.history.push({ content: note.content });
  if (note.history.length > 5) note.history.shift();

  note.content = content;
  return await note.save();
};

export const addCollaborator = async (noteId, collaboratorEmail) => {};
