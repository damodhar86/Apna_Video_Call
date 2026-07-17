import httpStatus from "http-status";
import { User } from "../models/user.model.js";
import { Meeting } from "../models/meeting.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";

const login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "please provide username and password" });
  }

  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res
        .status(httpStatus.NOT_FOUND)
        .json({ message: "user not found" });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "invalid credentials" });
    }

    const token = crypto.randomBytes(20).toString("hex");
    user.token = token;
    await user.save();

    return res.status(httpStatus.OK).json({ token });
  } catch (e) {
    return res.status(500).json({ message: `something went wrong ${e}` });
  }
};

const register = async (req, res) => {
  const { name, username, password } = req.body;

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res
        .status(httpStatus.FOUND)
        .json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      username,
      password: hashedPassword,
    });

    await newUser.save();
    return res.status(httpStatus.CREATED).json({ message: "User registered" });
  } catch (err) {
    return res.status(500).json({ message: `something went wrong ${err}` });
  }
};

const addToActivity = async (req, res) => {
  const { token, meeting_code } = req.body;
  if (!token || !meeting_code) {
    return res
      .status(400)
      .json({ message: "token and meeting_code are required" });
  }

  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "invalid token" });
    }

    const meeting = new Meeting({
      user_id: user._id,
      meetingCode: meeting_code,
    });

    await meeting.save();
    return res.status(httpStatus.CREATED).json({ message: "activity added" });
  } catch (err) {
    return res.status(500).json({ message: `something went wrong ${err}` });
  }
};

const getAllActivity = async (req, res) => {
  const { token } = req.query;
  if (!token) {
    return res.status(400).json({ message: "token is required" });
  }

  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "invalid token" });
    }

    const meetings = await Meeting.find({ user_id: user._id }).sort({
      date: -1,
    });
    return res.status(httpStatus.OK).json(meetings);
  } catch (err) {
    return res.status(500).json({ message: `something went wrong ${err}` });
  }
};

export { register, login, addToActivity, getAllActivity };
