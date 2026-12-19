import * as chai from "chai";
import chaiHttp, { request } from "chai-http";
import mongoose from "mongoose";
import "dotenv/config";

import server from "../src/server.js";
import User from "../src/model/user.model.js";

chai.use(chaiHttp);

const { expect } = chai;

before(async () => {
  if (!process.env.MONGODB_URI_TEST) {
    throw new Error("MONGODB_URI_TEST environment variable is required for tests");
  }
  await mongoose.connect(process.env.MONGODB_URI_TEST);
  await User.init();
});

after(async () => {
  await mongoose.disconnect();
});

describe("get profile", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  it("should get 200 with user profile", async () => {
    await request.execute(server).post("/api/auth/signup").send({
      fullName: "Anthony Salace",
      email: "anthony@gmail.com",
      password: "Anthony@12345",
    });

    const signinResponse = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        email: "anthony@gmail.com",
        password: "Anthony@12345",
      });

    expect(signinResponse).to.have.status(200);
    const cookies = signinResponse.headers["set-cookie"];

    const profileResponse = await request
      .execute(server)
      .get("/api/auth/profile")
      .set("Cookie", cookies);

    expect(profileResponse).to.have.status(200);
    expect(profileResponse.body.success).to.equal(true);
    expect(profileResponse.body.data.fullName).to.equal("Anthony Salace");
    expect(profileResponse.body.data.email).to.equal("anthony@gmail.com");
    expect(profileResponse.body.data.role).to.equal("user");
  });
});

describe("signin api", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  it("should return 400 for invalid input", async () => {
    const response = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        email: "si@gmail.com",
        password: "23",
      });

    expect(response).to.have.status(400);
  });

  it("should return 401 about email does not exists", async () => {
    await request.execute(server).post("/api/auth/signup").send({
      fullName: "Anthony Salace",
      email: "anthony@gmail.com",
      password: "Anthony@12345",
    });

    const response = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        email: "anthody@gmail.com",
        password: "Anthony@12345",
      });

    expect(response).to.have.status(401);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("Email does not exists");
  });

  it("should return 401 about password does not match", async () => {
    await request.execute(server).post("/api/auth/signup").send({
      fullName: "Anthony Salace",
      email: "anthony@gmail.com",
      password: "Anthony@12345",
    });

    const response = await request
      .execute(server)
      .post("/api/auth/signin")
      .send({
        email: "anthony@gmail.com",
        password: "Anthony@12346",
      });

    expect(response).to.have.status(401);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("Invalid password");
  });
});

describe("signup api", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  it("should return 400 for invalid input", async () => {
    const response = await request
      .execute(server)
      .post("/api/auth/signup")
      .send({
        fullName: "sidd",
        email: "sidd",
        password: "sidd@123",
      });

    expect(response).to.have.status(400);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal("validation failed");
  });

  it("should return 409 for existing email", async () => {
    await request.execute(server).post("/api/auth/signup").send({
      fullName: "Anthony Salace",
      email: "anthony@gmail.com",
      password: "Anthony@123",
    });

    const response = await request
      .execute(server)
      .post("/api/auth/signup")
      .send({
        fullName: "Anthony Salace",
        email: "anthony@gmail.com",
        password: "Anthony@123",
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

    expect(response).to.have.status(200);
    expect(response.body.success).to.equal(true);
    expect(response.body.data.fullName).to.equal("Anthony Salace");
    expect(response.body.data.email).to.equal("anthony@gmail.com");
  });
});
