import * as chai from "chai";
import chaiHttp, { request } from "chai-http";
import mongoose from "mongoose";
import "dotenv/config";

import server from "../src/server.js";
import User from "../src/model/user.model.js";
import { mockSignupData, mockSigninData } from "./fixtures/auth.fixtures.js";

chai.use(chaiHttp);

const { expect } = chai;

before(async () => {
  if (!process.env.MONGODB_URI_TEST) {
    throw new Error(
      "MONGODB_URI_TEST environment variable is required for tests",
    );
  }
  await mongoose.connect(process.env.MONGODB_URI_TEST);
  await User.init();
});

after(async () => {
  await mongoose.disconnect();
});

describe("signup api", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  it("should return 400 when invalid input", async () => {
    const response = await request
      .execute(server)
      .post("/api/auth/signup")
      .send({
        ...mockSignupData[1],
      });

    expect(response).to.have.status(400);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("validation failed");
  });

  it("should return 409 when email already exists", async () => {
    await request
      .execute(server)
      .post("/api/auth/signup")
      .send({
        ...mockSignupData[0],
      });

    const response = await request
      .execute(server)
      .post("/api/auth/signup")
      .send({
        ...mockSignupData[0],
      });

    expect(response).to.have.status(409);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("Email already exists");
  });

  it("should create user successfully", async () => {
    const response = await request
      .execute(server)
      .post("/api/auth/signup")
      .send({
        fullName: "Anthony Salace",
        email: "anthony@gmail.com",
        password: "Anthony@12345",
      });

    expect(response).to.have.status(201);
    expect(response.body.success).to.equal(true);
    expect(response.body.data.fullName).to.equal("Anthony Salace");
    expect(response.body.data.email).to.equal("anthony@gmail.com");
  });
});

describe("signin api", () => {
  beforeEach(async () => {
    User.deleteMany({});
  });

  it("should return 400 when invalid input", async () => {
    const response = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSigninData[1],
      });

    expect(response).to.have.status(400);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("Validation failed");
  });

  it("should return 401 when email does not exists", async () => {
    await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSignupData[0],
      });

    const response = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSigninData[0],
        email: "salace@gmail.com",
      });

    expect(response).to.have.status(401);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("Email does not exists");
  });

  it("should return 401 when email does not exists", async () => {
    await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSignupData[0],
      });

    const response = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSigninData[0],
        password: "Salace@12345",
      });

    expect(response).to.have.status(401);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("Invalid password");
  });

  it("should return 403 when email is not verified", async () => {
    await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSignupData[0],
      });

    const response = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSigninData[0],
      });

    expect(response).to.have.status(403);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("Email not verified");
  });

  it("should return 200 when login is successfull", async () => {
    await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSignupData[0],
      });

    await User.updateOne(
      { email: mockSigninData[0].email },
      { $set: { isVerified: true } },
    );

    const response = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        ...mockSigninData[0],
      });

    expect(response).to.have.status(200);
    expect(response.body.success).to.equal(true);
    expect(response.body.message).to.equal("Login Successfull");
  });
});
