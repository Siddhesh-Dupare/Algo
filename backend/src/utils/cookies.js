export const setAuthCookies = (response, accessToken, refreshToken) => {
  const isProduction = process.env.NODE_ENV === "production";
  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };

  response.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  response.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const clearAuthCookies = (response) => {
  response.clearCookie("accessToken", { path: "/" });
  response.clearCookie("refreshToken", { path: "/" });
};

export const getRefreshToken = (request) => {
  return request.cookies?.refreshToken;
};
