import bcrypt from "bcrypt";

import User from "../model/user.model.js";
import { signupSchema, signinSchema } from "../schema/auth.schema.js";

export const signup = async (request, response) => {
  try {
    const result = signupSchema.safeParse(request.body);

    if (!result.success) {
      return response.status(400).json({
        success: false,
        message: "validation failed",
        errors: result.error.flatten().fieldErrors,
      });
    }

    const { fullName, email, password } = result.data;

    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      return response.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: "user",
    });

    response.status(200).json({
      success: true,
      message: "Account created",
      data: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(`Signup controller failed ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server error",
      errors: error.message,
    });
  }
};

export const signin = async (request, response) => {
  try {
    const result = await signinSchema.safeParse(request.data);

    if (!result.success) {
      return response.status(400).json({
        success: false,
        message: "Validation failed",
        errors: z.treeifyError(result.error),
      });
    }

    const { email, password } = result.data;

    const existingEmail = await User.findOne({ email }).select("+password");

    if (!existingUser) {
      return response.status(401).json({
        success: false,
        message: "Email does not exists",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      existinEmail.password,
    );

    if (!isPasswordValid) {
      return response.status(401).json({
        success: false,
        message: "Invalid password",
      });
    }

    return response.status(200).json({
      success: true,
      message: "Login Successfull",
      user: {
        id: existingEmail._id,
        fullName: existingEmail.fullName,
        role: existingEmail.role,
      },
    });
  } catch (error) {
    console.log(`Failed to signin user ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server error",
      errors: error.message,
    });
  }
};
