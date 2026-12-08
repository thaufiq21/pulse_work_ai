import requireAuth from "../../middlewares/auth.js";
import { expect, test, describe, jest } from "@jest/globals";

describe("Testing Authentication requirement middleware", () => {
  let req;
  let res;
  let next;

  req = {
    headers: {},
  };

  res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  next = jest.fn();

  test("Auth header is missing", () => {
    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Login required" });
    expect(next).not.toHaveBeenCalled();
  });
  
});