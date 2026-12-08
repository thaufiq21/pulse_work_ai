
import axios from "axios";
import { Link, useNavigate } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),

  password: z
    .string()
    .min(1, "Password is required."),
});

const API_URL = "http://localhost:3000/api/auth/login";

const Login = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (formData) => {
    try {
      const { data } = await axios.post(API_URL, formData);

      // Check whether backend returned the required data
      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server.");
      }

      // Store JWT authentication token
      localStorage.setItem("pulseworksToken", data.token);

      // Store logged-in user information
      localStorage.setItem(
        "pulseworksUser",
        JSON.stringify(data.user)
      );

      // Navigate after successful login
      navigate("/tasks");
    } catch (requestError) {
      setError("root", {
        type: "server",
        message:
          requestError.response?.data?.message ??
          requestError.message ??
          "Unable to log in. Please try again.",
      });
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-white px-4 py-8 text-[#242424]">
      <section
        className="w-full max-w-[584px] rounded-[20px] border-2 border-[#aab5c5] bg-white px-11 pt-[50px] pb-7 max-sm:px-6 max-sm:pt-9"
        aria-labelledby="login-title"
      >
        <h1
          id="login-title"
          className="mb-12 text-center text-[32px] font-bold text-[#203b5e] max-sm:mb-9 max-sm:text-[27px]"
        >
          Pulseworks
        </h1>

        <form
          className="flex flex-col gap-7 max-sm:gap-5"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          {/* Email */}
          <label className="flex flex-col gap-1 text-base">
            Email

            <input
              type="email"
              placeholder="name@college.edu"
              autoComplete="email"
              {...register("email")}
              className="h-[60px] rounded-lg border-2 border-[#aab5c5] bg-[#eaf1fc] px-4 text-base outline-none transition focus:border-[#315477] focus:ring-4 focus:ring-blue-100 aria-invalid:border-[#b42318]"
              aria-invalid={Boolean(errors.email)}
            />

            {errors.email && (
              <span role="alert" className="text-[13px] text-[#b42318]">
                {errors.email.message}
              </span>
            )}
          </label>

          {/* Password */}
          <label className="flex flex-col gap-1 text-base">
            Password

            <input
              type="password"
              placeholder="**********"
              autoComplete="current-password"
              {...register("password")}
              className="h-[60px] rounded-lg border-2 border-[#aab5c5] bg-[#eaf1fc] px-4 text-base outline-none transition focus:border-[#315477] focus:ring-4 focus:ring-blue-100 aria-invalid:border-[#b42318]"
              aria-invalid={Boolean(errors.password)}
            />

            {errors.password && (
              <span role="alert" className="text-[13px] text-[#b42318]">
                {errors.password.message}
              </span>
            )}
          </label>

          {/* Login Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-0 min-h-[72px] rounded-xl bg-[#203b5e] text-[21px] font-bold text-white transition hover:bg-[#182f4d] focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>

          {/* Server Error */}
          {errors.root && (
            <p role="alert" className="text-[13px] text-[#b42318]">
              {errors.root.message}
            </p>
          )}
        </form>

        <p className="mt-10 text-center text-base text-[#536579]">
          New here?{" "}
          <Link
            to="/register"
            className="hover:underline"
          >
            Create a workspace
          </Link>
        </p>
      </section>
    </main>
  );
};

export default Login;
