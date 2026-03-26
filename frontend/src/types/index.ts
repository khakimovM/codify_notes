export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
}

export interface Note {
  _id: string;
  title: string;
  content: string;
  owner: User;
  collaborators: User[];
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
