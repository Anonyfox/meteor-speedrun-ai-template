import { Accounts } from "meteor/accounts-base";
import { Meteor } from "meteor/meteor";
import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AuthForm, UserCard } from "../../components/molecules";
import { useAuth } from "../../hooks";
import { AuthTemplate } from "./templates/Auth";

const BRAND = "Speedrun";

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") === "register" ? "register" : "login";

  // Mounted state - ensures server and client initial render match
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Reactive user state via hook
  const { user, userId } = useAuth();

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    Meteor.loginWithPassword({ email }, password, (err) => {
      setIsSubmitting(false);
      if (err instanceof Meteor.Error) {
        if (
          err.reason === "Incorrect password" ||
          err.reason === "User not found"
        ) {
          setError("Invalid email or password. Please try again.");
        } else {
          setError(err.reason || "Login failed. Please try again.");
        }
      }
    });
  };

  // Register handler
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    Accounts.createUser({ email, password }, (err) => {
      setIsSubmitting(false);
      if (err instanceof Meteor.Error) {
        if (err.reason === "Email already exists.") {
          setError("An account with this email already exists.");
        } else {
          setError(err.reason || "Registration failed. Please try again.");
        }
      }
    });
  };

  // Logout handler
  const handleLogout = () => {
    setIsLoggingOut(true);
    Accounts.logout((err) => {
      setIsLoggingOut(false);
      if (!err) {
        navigate("/");
      }
    });
  };

  // Format date for display
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric",
    }).format(date);
  };

  // Logged in state - check userId (available on server via FastRender)
  if (userId) {
    // Before mount (SSR + hydration): show loading state
    // This ensures server and client render identical HTML during hydration
    if (!mounted) {
      return (
        <>
          <Helmet>
            <title>My Account - {BRAND}</title>
          </Helmet>
          <AuthTemplate brand={BRAND}>
            <div className="text-center py-5">
              <output className="spinner-border text-primary mb-3 d-block mx-auto">
                <span className="visually-hidden">Loading...</span>
              </output>
              <p className="text-body-secondary">Loading profile...</p>
            </div>
          </AuthTemplate>
        </>
      );
    }

    // After mount: user data available from Meteor
    const email = user?.emails?.[0]?.address || "";
    const displayName = (user?.profile as { name?: string } | undefined)?.name;
    const createdAt = user?.createdAt ? formatDate(user.createdAt) : undefined;

    return (
      <>
        <Helmet>
          <title>My Account - {BRAND}</title>
        </Helmet>
        <AuthTemplate brand={BRAND}>
          <UserCard
            email={email}
            displayName={displayName}
            createdAt={createdAt}
            onLogout={handleLogout}
            isLoggingOut={isLoggingOut}
          />
        </AuthTemplate>
      </>
    );
  }

  // Login/Register state
  return (
    <>
      <Helmet>
        <title>
          {mode === "login" ? "Sign In" : "Create Account"} - {BRAND}
        </title>
      </Helmet>
      <AuthTemplate brand={BRAND}>
        <AuthForm
          mode={mode}
          title={mode === "login" ? "Sign in to your account" : "Create account"}
          submitLabel={mode === "login" ? "Sign In" : "Create Account"}
          error={error}
          isLoading={isSubmitting}
          email={email}
          password={password}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onSubmit={mode === "login" ? handleLogin : handleRegister}
          alternateLink={
            mode === "login"
              ? {
                  text: "Don't have an account?",
                  linkText: "Sign up",
                  href: "/account?mode=register",
                }
              : {
                  text: "Already have an account?",
                  linkText: "Sign in",
                  href: "/account?mode=login",
                }
          }
        />
      </AuthTemplate>
    </>
  );
};
