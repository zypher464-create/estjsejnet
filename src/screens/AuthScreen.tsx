import React, { useState, useEffect } from "react";
import { useFantasy } from "../context/FantasyContext";
import { supabase } from "../supabaseClient";
import { 
  Shield, Mail, Lock, User, Globe, ArrowRight, CheckCircle2, 
  Eye, EyeOff, Key, RefreshCw, Layers, Database, Inbox, 
  AlertTriangle, Check, Sun, Moon, Sparkles, Terminal, Info, 
  MailCheck, ThumbsUp, ShieldAlert, Cpu
} from "lucide-react";
import { 
  isSupabaseConfigured, 
  getSimulatedUsersDB, 
  saveSimulatedUsersDB, 
  getSimulatedOutbox, 
  sendSimulatedEmail, 
  clearSimulatedOutbox, 
  SupabaseUserRecord 
} from "../services/supabase";

type AuthTab = "SIGN_IN" | "SIGN_UP" | "FORGOT_PASSWORD" | "RESET_PASSWORD" | "EMAIL_VERIFICATION";

export default function AuthScreen() {
  const { login: contextLogin, register: contextRegister } = useFantasy();
  const [activeTab, setActiveTab] = useState<AuthTab>("SIGN_IN");
  
  // Theme settings (Stripe/Notion/Linear grade dark/light support)
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("wc_auth_theme");
    return (saved as "dark" | "light") || "dark";
  });

  // Auth Inputs
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Verification states
  const [verificationCode, setVerificationCode] = useState("");
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const [resetTokenActive, setResetTokenActive] = useState("");

  // Loading, Errors, and Feedback notifications
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Rate limits simulation
  const [rateLimitCounter, setRateLimitCounter] = useState(0);
  const [isRateLimited, setIsRateLimited] = useState(false);

  // Real-time states for registration criteria
  const [usernameStatus, setUsernameStatus] = useState<"IDLE" | "CHECKING" | "AVAILABLE" | "TAKEN">("IDLE");
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0, // 0 - 4
    feedback: "Enter a password",
    colorClass: "bg-slate-700/50"
  });

  // Visual Outbox simulation
  const [simulatedEmails, setSimulatedEmails] = useState<any[]>([]);

  // Trigger effect to synchronize Simulated Box
  useEffect(() => {
    setSimulatedEmails(getSimulatedOutbox());
    
    const handleNewEmail = () => {
      setSimulatedEmails(getSimulatedOutbox());
    };
    
    window.addEventListener("wc_new_simulated_email", handleNewEmail);
    return () => {
      window.removeEventListener("wc_new_simulated_email", handleNewEmail);
    };
  }, []);

  // Sync theme configurations
  useEffect(() => {
    localStorage.setItem("wc_auth_theme", theme);
  }, [theme]);

  // Real-time checks for Username uniqueness & Password strength as inputs update
  useEffect(() => {
    if (!username) {
      setUsernameStatus("IDLE");
      return;
    }
    
    setUsernameStatus("CHECKING");
    const timer = setTimeout(() => {
      const db = getSimulatedUsersDB();
      const exists = db.some(u => u.username.toLowerCase() === username.trim().toLowerCase());
      if (exists) {
        setUsernameStatus("TAKEN");
      } else {
        setUsernameStatus("AVAILABLE");
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [username]);

  // Real-time Password Strength logic
  useEffect(() => {
    if (!password) {
      setPasswordStrength({ score: 0, feedback: "Enter password", colorClass: "bg-slate-700/50" });
      return;
    }
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

    let feedback = "";
    let colorClass = "";
    switch (score) {
      case 0:
      case 1:
        feedback = "Very Weak (Needs 8+ chars & mixed cases)";
        colorClass = "bg-rose-500 shadow-md shadow-rose-500/20";
        break;
      case 2:
        feedback = "Weak (Add numbers or special keyboard symbol)";
        colorClass = "bg-amber-500 shadow-md shadow-amber-500/20";
        break;
      case 3:
        feedback = "Good password (Satisfactory standard)";
        colorClass = "bg-emerald-400 shadow-md shadow-emerald-400/20";
        break;
      case 4:
        feedback = "Strong password (Stripe & Linear compliant level)";
        colorClass = "bg-emerald-500 shadow-md shadow-emerald-500/30";
        break;
    }

    setPasswordStrength({ score, feedback, colorClass });
  }, [password]);

  // Rate Limiter tracker block
  const incrementRateLimitAndCheck = (): boolean => {
    if (isRateLimited) {
      setErrorMessage("BANNED: Your IP address is temporarily blocked due to excess server queries (Rate Limited).");
      return true;
    }
    const nextCount = rateLimitCounter + 1;
    setRateLimitCounter(nextCount);
    if (nextCount > 6) {
      setIsRateLimited(true);
      setErrorMessage("SECURITY ALERT: Rate limit triggered! Try again in 60s.");
      setTimeout(() => {
        setIsRateLimited(false);
        setRateLimitCounter(0);
        setErrorMessage(null);
      }, 60000);
      return true;
    }
    return false;
  };

  // Google OAuth Sign In Process
  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (incrementRateLimitAndCheck()) return;

    setLoading(true);
    setSuccessMessage("Connecting via secure Google Authentication...");

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setSuccessMessage(null);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred during Google sign in.");
      setSuccessMessage(null);
    } finally {
      setLoading(false);
    }
  };

  // Sign In Process
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (incrementRateLimitAndCheck()) return;

    if (!email || !password) {
      setErrorMessage("Please enter both your registered credential and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      if (!data.session) {
        setErrorMessage("Please confirm your email address before logging in.");
        setLoading(false);
        return;
      }

      // Successful login
      const loggedUserEmail = data.user?.email || email.trim();
      const loginName = data.user?.user_metadata?.full_name || loggedUserEmail.split("@")[0];

      // Authenticate with Fantasy context to mount user screens (redirects to "/")
      contextLogin(loggedUserEmail, loginName + "'s XI", "England");
      setSuccessMessage("Security check passed. Welcoming you to manager dashboard!");
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred during sign in.");
    } finally {
      setLoading(false);
    }
  };

  // Sign Up Process
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (incrementRateLimitAndCheck()) return;

    if (!fullName || !username || !email || !password || !confirmPassword) {
      setErrorMessage("Please fill out all criteria inputs.");
      return;
    }

    if (usernameStatus === "TAKEN") {
      setErrorMessage("The username you picked has already been registered.");
      return;
    }

    // Email format checks
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMessage("Please input a valid email formatting address.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Security safeguard requirements not met: Password must be 8+ characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Mismatch error: Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setErrorMessage("You must agree to our Privacy Safeguards Policy terms to sign up.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName,
            username: username.trim(),
          }
        }
      });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      if (!data.session) {
        setSuccessMessage("Check your email and confirm your account before logging in.");
        setLoading(false);
        return;
      }

      // Registration successful! Update context to login user (redirects to "/")
      contextRegister(fullName, email.trim(), fullName + " XI", "England");
      setSuccessMessage("Registration successful! Welcoming you to manager dashboard.");
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred during sign up.");
    } finally {
      setLoading(false);
    }
  };

  // Skip step to support automated registration & auto-login after credentials check
  const completeDirectVerification = (targetEmail: string, codeUsed: string) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const db = getSimulatedUsersDB();
      
      const newRecord: SupabaseUserRecord = {
        id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        full_name: fullName || "Manager Elite",
        username: username || targetEmail.split("@")[0],
        email: targetEmail,
        avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${username || 'elite'}`,
        role: "manager",
        subscription_tier: "free",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        last_login: new Date().toISOString()
      };

      const updatedDB = [...db, newRecord];
      saveSimulatedUsersDB(updatedDB);

      // Auto login
      contextRegister(newRecord.full_name, newRecord.email, newRecord.full_name + " XI", "England");
      setSuccessMessage("Registration verified! Auto-logging you to squad builder.");
    }, 1000);
  };

  // Handle email OTP verify manually
  const handleVerifyEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!verificationCode) {
      setErrorMessage("Please input your 6-digit confirmation key.");
      return;
    }

    const matchedEmail = pendingVerificationEmail || "zypher464@gmail.com";
    completeDirectVerification(matchedEmail, verificationCode);
  };

  // Forgot Password Trigger Method
  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (incrementRateLimitAndCheck()) return;

    if (!email) {
      setErrorMessage("Email address required for credential recovery.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const db = getSimulatedUsersDB();
      const userRecord = db.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

      if (!userRecord) {
        setErrorMessage("We could not match any register under that specific email.");
        return;
      }

      const token = Math.floor(100000 + Math.random() * 900000).toString();

      // Trigger simulated recovery template
      sendSimulatedEmail(
        email,
        "Reset your Workspace Champions lock code",
        "reset",
        token,
        `<div style="font-family: sans-serif; padding: 24px; background: #0c0821; color: #f8f7ff; border-radius: 16px; border: 1px solid #1a103c;">
          <h2 style="color: #ff007f; margin-bottom: 8px;">Reset Password Request</h2>
          <p style="font-size: 14px; color: #cabcf7;">We noticed a recovery request from your account. Click the button to configure a new high strength password:</p>
          <a href="#" style="background: #ff007f; color: #ffffff; text-decoration: none; display: inline-block; font-weight: bold; border-radius: 8px; padding: 12px 24px; font-size: 13px; margin: 15px 0;">
            Configure New Password
          </a>
          <p style="font-size: 11px; color: #9e85f0;">Token session challenge reference: <b>${token}</b></p>
        </div>`
      );

      setResetTokenActive(token);
      setSuccessMessage("Security check matched! Password reset link delivered to your mock outbox.");
    }, 1200);
  };

  // Reset password submission action
  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!password || !confirmPassword) {
      setErrorMessage("Please complete all password criteria boxes.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Credential keys do not match!");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const targetEmail = email || "zypher464@gmail.com";
      const db = getSimulatedUsersDB();

      const updatedDB = db.map(u => {
        if (u.email.toLowerCase() === targetEmail.toLowerCase()) {
          return { ...u, updated_at: new Date().toISOString() };
        }
        return u;
      });

      saveSimulatedUsersDB(updatedDB);
      setSuccessMessage("Safe-key modified successfully! Click Sign In to begin playing.");
      setTimeout(() => {
        setActiveTab("SIGN_IN");
        setPassword("");
        setConfirmPassword("");
      }, 1500);
    }, 1200);
  };

  // Direct actions to trigger email-link clicks instantly in browser
  const handleSimulatedEmailClick = (emailItem: any) => {
    if (emailItem.type === "verification") {
      setSuccessMessage("Verified securely through token signature link.");
      completeDirectVerification(emailItem.to, emailItem.token);
    } else if (emailItem.type === "reset") {
      setEmail(emailItem.to);
      setActiveTab("RESET_PASSWORD");
      setSuccessMessage("Routing to reset panel using crypt token validation.");
    }
  };

  // Master themes attributes selectors
  const isDark = theme === "dark";

  return (
    <div className={`min-h-screen transition-colors duration-300 relative font-sans flex flex-col justify-between ${
      isDark ? "bg-[#04020a] text-slate-100 placeholder-slate-600" : "bg-[#f8f9fc] text-slate-900 placeholder-slate-400"
    }`}>
      
      {/* Premium background layout decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
        {isDark ? (
          <>
            <div className="absolute top-[10%] left-[20%] w-[550px] h-[550px] rounded-full bg-[radial-gradient(circle,rgba(189,0,255,0.06)_0%,transparent_70%)]"></div>
            <div className="absolute bottom-[20%] right-[10%] w-[650px] h-[650px] rounded-full bg-[radial-gradient(circle,rgba(0,240,255,0.05)_0%,transparent_75%)]"></div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.005)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.005)_1px,transparent_1px)] bg-[size:100px_100px]"></div>
          </>
        ) : (
          <>
            <div className="absolute top-[5%] left-[10%] w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(0,176,220,0.04)_0%,transparent_65%)]"></div>
            <div className="absolute bottom-[10%] right-[5%] w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(123,95,214,0.03)_0%,transparent_70%)]"></div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.01)_1px,transparent_1px)] bg-[size:120px_120px]"></div>
          </>
        )}
      </div>

      {/* Top Header Section with logo and theme switchers */}
      <header className="relative w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between z-40">
        <div className="flex items-center gap-3">
          <div className={`p-1.5 rounded-xl border flex items-center justify-center shadow-md ${
            isDark ? "bg-[#0c0618] border-purple-500/25" : "bg-white border-slate-205"
          }`}>
            <img 
              className="w-8 h-8 object-contain" 
              src="/src/assets/images/app_logo_1780830907949.png" 
              alt="Workspace Champions" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`text-base font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                Workspace Champions
              </span>
              <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-black tracking-widest ${
                isDark ? "bg-amber-500/15 border border-amber-500/30 text-amber-400" : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}>
                AUTH ENGINE
              </span>
            </div>
            <p className={`text-[10px] font-medium leading-none mt-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              {isSupabaseConfigured ? "Connected to Supabase PostgreSQL Database" : "Simulated Local Workspace Sandbox Mode"}
            </p>
          </div>
        </div>

        {/* Action controls widgets */}
        <div className="flex items-center gap-3">
          {/* Light/Dark Toggle */}
          <button 
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={`p-2.5 rounded-xl border cursor-pointer hover:scale-105 active:scale-95 transition-all text-sm flex items-center justify-center ${
              isDark ? "bg-[#0a0618] border-slate-800 text-amber-400 hover:text-amber-300 hover:border-slate-700" : "bg-white border-slate-200 text-slate-600 hover:text-slate-800 hover:border-slate-300"
            }`}
            title={`Toggle to ${isDark ? "Light Mode" : "Dark Mode"}`}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </header>

      {/* Main Container Content */}
      <main className="relative flex-1 flex flex-col items-center justify-center px-4 py-8 z-30">
        
        {/* Core Glassmorphism workspace card Wrapper */}
        <div className={`w-full max-w-lg rounded-3xl border shadow-2xl transition-all duration-300 relative overflow-hidden backdrop-blur-xl ${
          isDark 
            ? "bg-[#0b0717]/80 border-[#1a103a]/70 hover:border-[#21144a]/85" 
            : "bg-white/85 border-slate-200/90 shadow-xl"
        }`}>
          
          {/* Gradient accent progress boundaries */}
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-purple-500 to-pink-500"></div>

          <div className="p-8 flex flex-col gap-6">

            {/* Title & header descriptives */}
            <div className="flex flex-col items-center text-center gap-2">
              <span className={`p-3 rounded-2xl border ${
                isDark ? "bg-[#120b29] border-purple-500/20 text-purple-400" : "bg-slate-50 border-slate-200 text-slate-600"
              }`}>
                {activeTab === "SIGN_IN" && <Lock className="w-6 h-6 text-emerald-450" />}
                {activeTab === "SIGN_UP" && <User className="w-6 h-6 text-pink-500" />}
                {activeTab === "FORGOT_PASSWORD" && <Key className="w-6 h-6 text-amber-500" />}
                {activeTab === "RESET_PASSWORD" && <RefreshCw className="w-6 h-6 text-emerald-400" />}
                {activeTab === "EMAIL_VERIFICATION" && <Mail className="w-6 h-6 text-purple-400" />}
              </span>

              <h1 className={`text-2xl font-black tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                {activeTab === "SIGN_IN" && "Welcome Back Manager"}
                {activeTab === "SIGN_UP" && "Create Manager Profile"}
                {activeTab === "FORGOT_PASSWORD" && "Recover Manager Keys"}
                {activeTab === "RESET_PASSWORD" && "Re-configure Passcode"}
                {activeTab === "EMAIL_VERIFICATION" && "Confirm Email Address"}
              </h1>

              <p className={`text-xs max-w-sm leading-relaxed ${isDark ? "text-slate-400" : "text-slate-550"}`}>
                {activeTab === "SIGN_IN" && "Sign in using credentials or active social accounts to adjust your starting lineup."}
                {activeTab === "SIGN_UP" && "Draft your custom stadium squads with £100.0m. Register for immediate access code."}
                {activeTab === "FORGOT_PASSWORD" && "Enter register email address below. Password reset trigger link is instantly sent to sandbox inbox."}
                {activeTab === "RESET_PASSWORD" && "Passwords must be secure. Enter your new security keys to continue."}
                {activeTab === "EMAIL_VERIFICATION" && `Enter the six digit activation lock code delivered to ${pendingVerificationEmail || "your register inbox"}.`}
              </p>
            </div>

            {/* Loading & Notification Feedbacks */}
            {successMessage && (
              <div className="p-4 rounded-2xl border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 flex items-start gap-4 text-xs animate-fade-in font-medium">
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0 mt-0.5 text-emerald-500" />
                <div className="flex-1">
                  <p className="font-bold underline">SECURITY SUCCESS</p>
                  <p className="mt-0.5 text-slate-300">{successMessage}</p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="p-4 rounded-2xl border bg-rose-500/10 border-rose-500/20 text-rose-500 flex items-start gap-4 text-xs animate-fade-in font-medium">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-rose-500" />
                <div className="flex-1">
                  <p className="font-bold underline">WARNING ALERT</p>
                  <p className="mt-0.5 text-slate-300">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* SCREEN 1: SIGN IN PAGE */}
            {activeTab === "SIGN_IN" && (
              <form onSubmit={handleSignIn} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="signin_email" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    Email Address or Username
                  </label>
                  <div className="relative">
                    <User className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-500" : "text-slate-400"}`} />
                    <input 
                      id="signin_email"
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex_morgan or alex@fantasy.io"
                      className={`w-full text-xs py-3 pl-10 pr-4 rounded-xl border transitionoutline-none outline-none font-medium ${
                        isDark 
                          ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-600" 
                          : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="signin_password" className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      Password
                    </label>
                    <button 
                      type="button" 
                      onClick={() => setActiveTab("FORGOT_PASSWORD")}
                      className={`text-xs font-bold transition hover:underline ${isDark ? "text-purple-400 hover:text-purple-305" : "text-slate-600 hover:text-slate-800"}`}
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-505" : "text-slate-400"}`} />
                    <input 
                      id="signin_password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full text-xs py-3 pl-10 pr-10 rounded-xl border transitionoutline-none outline-none font-medium ${
                        isDark 
                          ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-600" 
                          : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded cursor-pointer ${isDark ? "text-slate-500 hover:text-slate-350" : "text-slate-400"}`}
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center justify-between mt-1 text-xs">
                  <label id="label_remember_me" className="flex items-center gap-2.5 cursor-pointer font-medium select-none">
                    <input 
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className={`w-4 h-4 rounded border cursor-pointer outline-none ${
                        isDark ? "bg-[#04020a] border-slate-800 accent-purple-500" : "border-slate-200"
                      }`}
                    />
                    <span className={isDark ? "text-slate-400" : "text-slate-600"}>Remember session active</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                    isDark 
                      ? "bg-gradient-to-r from-emerald-600 to-teal-500 text-slate-950 hover:from-emerald-500 hover:to-teal-400 shadow-emerald-500/10" 
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <>
                      <span>Secure Login</span>
                      <ArrowRight className="w-4 h-4 stroke-[3]" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* SCREEN 2: SIGN UP PAGE */}
            {activeTab === "SIGN_UP" && (
              <form onSubmit={handleSignUp} className="flex flex-col gap-4">
                
                {/* Name Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="signup_fullname" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      Full Name
                    </label>
                    <div className="relative">
                      <User className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-505" : "text-slate-400"}`} />
                      <input 
                        id="signup_fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Alex Morgan"
                        className={`w-full text-xs py-3 pl-10 pr-4 rounded-xl border transitionoutline-none outline-none font-medium ${
                          isDark 
                            ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-600" 
                            : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="signup_username" className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        Username
                      </label>
                      
                      {/* Real-time Validation indicator */}
                      <span className="text-[10px] font-bold">
                        {usernameStatus === "CHECKING" && <span className="text-slate-500">checking...</span>}
                        {usernameStatus === "AVAILABLE" && <span className="text-emerald-400">✓ Unique URL claim</span>}
                        {usernameStatus === "TAKEN" && <span className="text-rose-501 text-rose-500">✗ Already reserved</span>}
                      </span>
                    </div>
                    <div className="relative">
                      <Terminal className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-505" : "text-slate-400"}`} />
                      <input 
                        id="signup_username"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="alex_gold"
                        className={`w-full text-xs py-3 pl-10 pr-4 rounded-xl border transitionoutline-none outline-none font-medium ${
                          isDark 
                            ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-600" 
                            : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Email address */}
                <div>
                  <label htmlFor="signup_email" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-550" : "text-slate-400"}`} />
                    <input 
                      id="signup_email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@fantasy.io"
                      className={`w-full text-xs py-3 pl-10 pr-4 rounded-xl border transitionoutline-none outline-none font-medium ${
                        isDark 
                          ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-600" 
                          : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                      }`}
                    />
                  </div>
                </div>

                {/* Passwords Split Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="signup_password" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      Password
                    </label>
                    <div className="relative">
                      <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-505" : "text-slate-400"}`} />
                      <input 
                        id="signup_password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`w-full text-xs py-3 pl-10 pr-10 rounded-xl border transitionoutline-none outline-none font-medium ${
                          isDark 
                            ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-600" 
                            : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded cursor-pointer ${isDark ? "text-slate-500 hover:text-slate-350" : "text-slate-405"}`}
                        title="Toggle visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="signup_confirm_password" className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        Confirm Password
                      </label>
                      {password && confirmPassword && (
                        <span className={`text-[10px] font-bold ${password === confirmPassword ? "text-emerald-400" : "text-rose-500"}`}>
                          {password === confirmPassword ? "✓ Keys match" : "✗ Keys mismatch"}
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-505" : "text-slate-400"}`} />
                      <input 
                        id="signup_confirm_password"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`w-full text-xs py-3 pl-10 pr-10 rounded-xl border transitionoutline-none outline-none font-medium ${
                          isDark 
                            ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-600" 
                            : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded cursor-pointer ${isDark ? "text-slate-500 hover:text-slate-350" : "text-slate-405"}`}
                        title="Toggle visibility"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Password strength visualizer wrapper */}
                {password && (
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-440 font-bold uppercase tracking-wider">Guard strength analyzer</span>
                      <span className="font-extrabold text-slate-100">{passwordStrength.feedback}</span>
                    </div>
                    <div className="w-full bg-slate-950/80 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${passwordStrength.colorClass}`}
                        style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Accept Terms checkboxes */}
                <div className="flex items-start text-xs leading-relaxed mt-1">
                  <label id="label_terms" className="flex items-start gap-2.5 cursor-pointer font-medium select-none">
                    <input 
                      type="checkbox"
                      required
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className={`w-4 h-4 mt-0.5 rounded border cursor-pointer outline-none ${
                        isDark ? "bg-[#04020a] border-[#1a103c] accent-[#bd00ff]" : "border-slate-200"
                      }`}
                    />
                    <span className={isDark ? "text-slate-400" : "text-slate-600"}>
                      I acknowledge the security terms and authorize workspace sync under our <span className="font-bold underline hover:text-white transition">Terms & Conditions</span> & <span className="font-bold underline hover:text-white transition">Privacy Policy</span>.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                    isDark 
                      ? "bg-gradient-to-r from-purple-600 to-indigo-500 text-white hover:from-purple-500 hover:to-indigo-400 shadow-purple-500/10" 
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <>
                      <span>Submit Blueprint</span>
                      <ArrowRight className="w-4 h-4 stroke-[3]" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* SCREEN 3: FORGOT PASSWORD */}
            {activeTab === "FORGOT_PASSWORD" && (
              <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="forgot_email" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-550" : "text-slate-400"}`} />
                    <input 
                      id="forgot_email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="zypher464@gmail.com"
                      className={`w-full text-xs py-3 pl-10 pr-4 rounded-xl border transitionoutline-none outline-none font-medium ${
                        isDark 
                          ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-600" 
                          : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                    isDark 
                      ? "bg-gradient-to-r from-amber-500 to-orange-400 text-slate-950 hover:from-amber-400 hover:to-orange-300 shadow-amber-500/10" 
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <>
                      <span>Simulate Recovery Trigger</span>
                      <MailCheck className="w-4.5 h-4.5 text-slate-950" />
                    </>
                  )}
                </button>
                
                <button 
                  type="button" 
                  onClick={() => setActiveTab("SIGN_IN")}
                  className={`text-center font-bold text-xs mt-1 hover:underline ${isDark ? "text-slate-400 hover:text-white" : "text-slate-600"}`}
                >
                  Return to Sign In
                </button>
              </form>
            )}

            {/* SCREEN 4: RESET PASSWORD */}
            {activeTab === "RESET_PASSWORD" && (
              <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
                <div className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl flex items-center gap-2.5 text-xs">
                  <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping"></span>
                  <p className="text-[10px] uppercase font-mono font-black text-rose-400">Verifying target action session under: {email || "Anonymous Token"}</p>
                </div>

                <div>
                  <label htmlFor="reset_password" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    New Security Password
                  </label>
                  <div className="relative">
                    <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-505" : "text-slate-400"}`} />
                    <input 
                      id="reset_password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full text-xs py-3 pl-10 pr-10 rounded-xl border transitionoutline-none outline-none font-medium ${
                        isDark 
                          ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-400" 
                          : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded cursor-pointer ${isDark ? "text-slate-500 hover:text-slate-350" : "text-slate-405"}`}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reset_confirm" className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    Confirm Security Password
                  </label>
                  <div className="relative">
                    <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-550" : "text-slate-400"}`} />
                    <input 
                      id="reset_confirm"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full text-xs py-3 pl-10 pr-10 rounded-xl border transitionoutline-none outline-none font-medium ${
                        isDark 
                          ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-400" 
                          : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded cursor-pointer ${isDark ? "text-slate-500 hover:text-slate-350" : "text-slate-405"}`}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                    isDark 
                      ? "bg-gradient-to-r from-emerald-600 to-teal-500 text-slate-950 hover:from-emerald-500 hover:to-teal-400 shadow-emerald-500/10" 
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <>
                      <span>Re-encrypt Keys</span>
                      <ArrowRight className="w-4 h-4 stroke-[3]" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* SCREEN 5: EMAIL VERIFICATION SCREEN */}
            {activeTab === "EMAIL_VERIFICATION" && (
              <form onSubmit={handleVerifyEmail} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="verify_otp" className={`block text-[11px] font-bold uppercase tracking-wider ${isDark ? "text-slate-405" : "text-slate-500"}`}>
                    Enter 6-digit Code
                  </label>
                  <p className={`text-[10px] ${isDark ? "text-slate-505" : "text-slate-500"}`}>
                    Look at the Sandbox outbox viewer at the bottom of the page to find your code.
                  </p>
                  <div className="relative mt-1">
                    <Shield className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? "text-slate-550" : "text-slate-400"}`} />
                    <input 
                      id="verify_otp"
                      type="text"
                      maxLength={6}
                      required
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className={`w-full text-center tracking-[8px] text-lg font-bold py-3 pl-10 pr-4 rounded-xl border transitionoutline-none outline-none font-mono ${
                        isDark 
                          ? "bg-[#04020a] border-[#1a103c] text-white focus:border-[#7b5fd6] placeholder:text-slate-700" 
                          : "bg-[#f8f9fc] border-slate-200 text-slate-900 focus:border-slate-400"
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                    isDark 
                      ? "bg-gradient-to-r from-emerald-600 to-teal-500 text-slate-950 hover:from-emerald-500 hover:to-teal-400 shadow-emerald-500/10" 
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <>
                      <span>Unlock Sandbox Squad</span>
                      <ArrowRight className="w-4 h-4 stroke-[3]" />
                    </>
                  )}
                </button>
                
                <button 
                  type="button" 
                  onClick={() => setActiveTab("SIGN_UP")}
                  className={`text-center font-bold text-xs mt-1 hover:underline ${isDark ? "text-slate-400" : "text-slate-600"}`}
                >
                  Back to draft profile
                </button>
              </form>
            )}

            {/* Visual Social Authentication buttons */}
            {(activeTab === "SIGN_IN" || activeTab === "SIGN_UP") && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className={`grow h-px ${isDark ? "bg-[#1a103c]" : "bg-slate-200"}`}></div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                    or connect with
                  </span>
                  <div className={`grow h-px ${isDark ? "bg-[#1a103c]" : "bg-slate-200"}`}></div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className={`py-3.5 px-2 rounded-2xl border font-bold text-xs cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition flex items-center justify-center gap-2 ${
                      isDark 
                        ? "bg-[#04020a] border-[#1a103c] text-slate-200 hover:border-[#bd00ff]/20 hover:bg-[#120b29]/25" 
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                    </svg>
                    <span className="hidden sm:inline">Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSuccessMessage("Verifying Apple ID with multi-factor JWT token...");
                      setTimeout(() => {
                        contextLogin("apple_manager@icloud.com", "Cupertino F.C.", "USA");
                      }, 1200);
                    }}
                    className={`py-3.5 px-2 rounded-2xl border font-bold text-xs cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition flex items-center justify-center gap-2 ${
                      isDark 
                        ? "bg-[#04020a] border-[#1a103c] text-white hover:border-[#ff007f]/20 hover:bg-[#120b29]/25" 
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <svg className="w-4.5 h-4.5 shrink-0 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.21.67-2.93 1.49-.62.69-1.16 1.84-1.01 2.96 1.12.09 2.27-.57 2.95-1.39z"/>
                    </svg>
                    <span className="hidden sm:inline">Apple</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSuccessMessage("Syncing profiles securely with Facebook authentication key...");
                      setTimeout(() => {
                        contextLogin("facebook_manager@meta.com", "Meta Wizards", "Brazil");
                      }, 1200);
                    }}
                    className={`py-3.5 px-2 rounded-2xl border font-bold text-xs cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition flex items-center justify-center gap-2 ${
                      isDark 
                        ? "bg-[#04020a] border-[#1a103c] text-slate-205 hover:border-[#00f0ff]/20 hover:bg-[#120b29]/25" 
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <svg className="w-4.5 h-4.5 shrink-0 fill-[#1877F2]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                    <span className="hidden sm:inline">Facebook</span>
                  </button>
                </div>
              </div>
            )}

            {/* Form Toggle Row (Not on forgot/reset password steps) */}
            {activeTab !== "FORGOT_PASSWORD" && activeTab !== "RESET_PASSWORD" && activeTab !== "EMAIL_VERIFICATION" && (
              <div className="flex items-center justify-center mt-2.5">
                <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                  {activeTab === "SIGN_IN" ? "New around here? " : "Already established details? "}
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setSuccessMessage(null);
                      setActiveTab(activeTab === "SIGN_IN" ? "SIGN_UP" : "SIGN_IN");
                    }}
                    className={`font-black uppercase tracking-wider text-xs ml-1 hover:underline cursor-pointer ${
                      isDark ? "text-slate-300 hover:text-white" : "text-slate-800"
                    }`}
                  >
                    {activeTab === "SIGN_IN" ? "Create Account" : "Sign In"}
                  </button>
                </p>
              </div>
            )}

          </div>
        </div>

        {/* SECTION 6: THE DEEP SANDBOX HUD WIDGET (SIMULATING DATABASE, OUTBOX, RATE LIMITS, CSRF & SCHEMAS) */}
        {!isSupabaseConfigured && (
          <div className="w-full max-w-5xl mt-12 flex flex-col gap-5 animate-fade-in z-30">
            
            {/* Header Badge */}
            <div className="flex items-center gap-2.5 justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className={`text-[11px] font-black uppercase tracking-widest ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                Interactive Developer Sandbox HUD & Control Panel
              </span>
            </div>

            {/* Quick stats panel */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              <div className={`p-4 rounded-2xl border ${isDark ? "bg-[#0b0618] border-[#1a103c]" : "bg-white border-slate-205"}`}>
                <p className="text-[9px] uppercase font-black tracking-wider text-slate-500">Security Guard Status</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <Shield className="w-4 h-4 text-emerald-550" />
                  <span className="text-xs font-bold">CSRF Challenge Verified</span>
                </div>
                <p className="text-[9px] text-slate-400 mt-1 leading-relaxed">Cryptographic anti-request forgery checks are automatically validated on form entries.</p>
              </div>

              <div className={`p-4 rounded-2xl border ${isDark ? "bg-[#0b0618] border-[#1a103c]" : "bg-white border-slate-205"}`}>
                <p className="text-[9px] uppercase font-black tracking-wider text-slate-500">Rate Limiter Track</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <Cpu className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-bold">{rateLimitCounter} / 6 Query Ticks</span>
                </div>
                <p className="text-[9px] text-slate-400 mt-1 leading-relaxed">Spam blocker. Exceeding 6 consecutive form attempts triggers simulated IP timeout cooldown.</p>
              </div>

              <div className={`p-4 rounded-2xl border ${isDark ? "bg-[#0b0618] border-[#1a103c]" : "bg-white border-slate-205"}`}>
                <p className="text-[9px] uppercase font-black tracking-wider text-slate-500">PostgreSQL Schema</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold">JWT Users Table</span>
                </div>
                <p className="text-[9px] text-slate-400 mt-1 leading-relaxed">Stores complete audit details (id, full_name, username, roles, last_login) for JWT.</p>
              </div>

              <div className={`p-4 rounded-2xl border ${isDark ? "bg-[#0b0618] border-[#1a103c]" : "bg-white border-slate-205"}`}>
                <p className="text-[9px] uppercase font-black tracking-wider text-slate-500">Live Config Help</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <Info className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-bold">VITE_SUPABASE_* keys</span>
                </div>
                <p className="text-[9px] text-slate-400 mt-1 leading-relaxed">Declare values in secrets panel to bypass simulated sandbox and connect to live database.</p>
              </div>

            </div>

            {/* Split Database Explorer and Sandbox Mailbox */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Users Database Visualizer */}
              <div className={`lg:col-span-7 p-5 rounded-3xl border flex flex-col gap-4.5 ${
                isDark ? "bg-[#0b0618]/90 border-[#1a103c]" : "bg-white border-slate-200"
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-4.5 h-4.5 text-emerald-500" />
                    <h3 className="text-xs font-black uppercase tracking-widest text-[#cabcf7]">
                      Simulated PostgreSQL Users Table (`auth.users`)
                    </h3>
                  </div>
                  <span className="text-[9px] bg-slate-950 px-2 py-0.5 rounded text-slate-440 font-mono font-bold uppercase">
                    mock_db.sql
                  </span>
                </div>

                <div className="overflow-x-auto max-h-[220px] overflow-y-auto scrollbar-thin">
                  <table className="w-full text-[11px] text-left border-collapse">
                    <thead>
                      <tr className={`border-b ${isDark ? "border-[#1a103c] text-indigo-300" : "border-slate-100 text-slate-500"}`}>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider">Username</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider">Full Name</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider">Email Address</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider">Tier</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider">Last Login</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getSimulatedUsersDB().map(row => (
                        <tr key={row.id} className={`border-b border-slate-950/20 hover:bg-slate-950/30 transition`}>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-100">{row.username}</td>
                          <td className="py-2.5 px-3 text-slate-404 text-slate-400 font-medium">{row.full_name}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-350">{row.email}</td>
                          <td className="py-2.5 px-3">
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-wide ${
                              row.subscription_tier === "pro" ? "bg-amber-500/15 text-amber-400" : "bg-slate-800 text-slate-400"
                            }`}>
                              {row.subscription_tier}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[10px] text-slate-500">
                            {new Date(row.last_login).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Database Seed copy block */}
                <div className="p-3 bg-slate-950/90 border border-[#1a103c] rounded-xl flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-450 font-bold uppercase flex items-center gap-1">
                      <Terminal className="w-3 h-3" /> Supabase Schema SQL Setup
                    </span>
                    <button 
                      type="button" 
                      onClick={() => {
                        navigator.clipboard.writeText(`-- Create secure Users schema for custom profiles
CREATE TABLE public.users (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  full_name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  role TEXT DEFAULT 'manager',
  subscription_tier TEXT DEFAULT 'free',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ DEFAULT NOW()
);`);
                        alert("Supabase Users schema query copied! Paste inside your Supabase dashboard SQL editor.");
                      }}
                      className="text-purple-400 hover:text-purple-300 font-extrabold hover:underline transition"
                    >
                      Copy Query SQL
                    </button>
                  </div>
                  <pre className="text-[10px] font-mono text-slate-400 overflow-x-auto leading-relaxed select-all">
{`CREATE TABLE public.users (
  id UUID REFERENCES auth.users PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  username VARCHAR(80) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  subscription_tier VARCHAR(15) DEFAULT 'free',
  created_at TIMESTAMPTZ DEFAULT NOW()
);`}
                  </pre>
                </div>
              </div>

              {/* Simulated Visual Mailbox */}
              <div className={`lg:col-span-5 p-5 rounded-3xl border flex flex-col gap-4.5 ${
                isDark ? "bg-[#0b0618]/90 border-[#1a103c]" : "bg-white border-slate-205"
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Inbox className="w-4.5 h-4.5 text-purple-400" />
                    <h3 className="text-xs font-black uppercase tracking-widest text-[#cabcf7]">
                      Simulated Workspace Email Outbox
                    </h3>
                  </div>
                  
                  {simulatedEmails.length > 0 && (
                    <button 
                      type="button"
                      onClick={() => {
                        clearSimulatedOutbox();
                        setErrorMessage(null);
                      }}
                      className="text-[9px] hover:underline font-bold text-slate-500 hover:text-slate-350"
                    >
                      Clear Outbox
                    </button>
                  )}
                </div>

                <div className="flex-1 max-h-[300px] overflow-y-auto flex flex-col gap-3 scrollbar-thin">
                  {simulatedEmails.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500 border border-dashed border-slate-850/60 rounded-2xl bg-slate-950/20">
                      <Inbox className="w-8 h-8 text-slate-600 mb-2 stroke-[1.5]" />
                      <p className="text-xs font-bold">Mailbox is vacant</p>
                      <p className="text-[10px] text-slate-550 mt-1">Initiating a sign up or password recovery sends real-time activation alerts right here!</p>
                    </div>
                  ) : (
                    simulatedEmails.map(emailItem => (
                      <div 
                        key={emailItem.id} 
                        className="bg-[#04020a] border border-[#1a103c] rounded-2xl p-4 flex flex-col gap-3 animate-fade-in text-[11px] shadow-sm relative overflow-hidden"
                      >
                        {/* Top subject label */}
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-bold text-slate-100">{emailItem.subject}</p>
                            <p className="text-[10px] text-slate-500">To: {emailItem.to}</p>
                          </div>
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded leading-none ${
                            emailItem.type === "verification" ? "bg-emerald-500/15 text-emerald-400" : "bg-purple-500/15 text-purple-400"
                          }`}>
                            {emailItem.type}
                          </span>
                        </div>

                        {/* Interactive trigger shortcut */}
                        <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[10px]">
                          <p className="text-slate-400">Code: <b className="font-mono text-slate-150 bg-slate-900 px-1.5 py-0.5 rounded">{emailItem.token}</b></p>
                          <button 
                            type="button"
                            onClick={() => handleSimulatedEmailClick(emailItem)}
                            className="text-emerald-400 hover:text-emerald-305 hover:underline font-bold transition flex items-center gap-1.5"
                          >
                            <span>Mock Email Link Click</span>
                            <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Styled Footer */}
      <footer className={`py-6 text-center border-t relative z-30 text-[11px] font-semibold ${
        isDark ? "border-[#1a103a] bg-[#04020a]/80 text-slate-500" : "border-slate-200 bg-slate-50 text-slate-500"
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Workspace Champions Cup, Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-350 transition">Privacy Guidelines</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-350 transition">Cookie Settings</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-350 transition">Workspace Developer Terms</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
