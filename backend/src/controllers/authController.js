import * as authService from "../services/authService.js";

export const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const data = await authService.loginUser(req.body.email, req.body.password);
    res.json(data);
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
};
