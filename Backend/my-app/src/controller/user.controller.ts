// controllers/userController.ts

import { Request, Response } from "express";
import User from "../models/userModel";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export const getUsers = async (
  req: Request,
  res: Response
) => {
  try {
    const users = await User.find()
      .select("-password");

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getUser = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


export const getLoginProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const user = await User.findById(
      req?.user?.id
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};