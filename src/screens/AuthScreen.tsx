/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useFantasy } from "../context/FantasyContext";
import { Shield, Mail, Lock, User, Globe, ArrowRight, CheckCircle2 } from "lucide-react";

export default function AuthScreen() {
  const { register, login } = useFantasy();
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [forgotMode, setForgotMode] = useState<boolean>(false);

  // Form states
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [teamName, setTeamName] = useState<string>("");
  const [country, setCountry] = useState<string>("England");
  const [password, setPassword] = useState<string>("");

  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (forgotMode) {
      if (!email) {
        setFeedback("Please enter a valid email address.");
        return;
      }
      setFeedback("Reset link sent! Please check your email inbox to proceed.");
      return;
    }

    if (isLogin) {
      if (!email || !password) {
        setFeedback("Please fill in all credentials.");
        return;
      }
      login(email, "Apex Wanderers", "England");
    } else {
      if (!name || !email || !teamName || !password) {
        setFeedback("Please fill in all registration fields.");
        return;
      }
      register(name, email, teamName, country);
    }
  };

  const countries = [
    "England",
    "Argentina",
    "France",
    "Brazil",
    "Germany",
    "Spain",
    "USA"
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-200 relative overflow-hidden font-sans">
      
      {/* Decorative Stadium Circles Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-emerald-500/5 pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-emerald-500/10 pointer-events-none animate-pulse"></div>

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 flex flex-col gap-6">
        
        {/* Header Icon */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-800 shadow-lg shadow-slate-950/40 p-1 mb-2">
            <img
              src="/src/assets/images/app_logo_1780830907949.png"
              alt="World Cup Fantasy Logo"
              className="w-full h-full object-contain select-none"
              referrerPolicy="no-referrer"
            />
          </div>
          <h2 className="text-xl font-sans font-bold tracking-tight text-white mt-1">
            {forgotMode ? "Reset Password" : isLogin ? "Welcome Back Manager" : "Create Account"}
          </h2>
          <p className="text-xs text-slate-400">
            {forgotMode
              ? "Confirm your registered email for password recovery"
              : isLogin
              ? "Log in to inspect your squad and draft real-time changes"
              : "Draft your 15-player lineup with £100.0m today"}
          </p>
        </div>

        {/* Auth Feedback banner */}
        {feedback && (
          <div className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2.5 ${
            feedback.includes("Reset") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border border-red-500/20 text-red-400"
          }`}>
            <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Inputs Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Sign Up Specific Inputs */}
          {!isLogin && !forgotMode && (
            <>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">FullName</label>
                <div className="relative mt-1">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-505" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 transition outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Squad Team Name</label>
                <div className="relative mt-1">
                  <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-505" />
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. London Red Devils"
                    className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 transition outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Manager Country League</label>
                <div className="relative mt-1">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-505" />
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 transition outline-none cursor-pointer"
                  >
                    {countries.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Core inputs (Email, Password) */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Email Address</label>
            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-505" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 transition outline-none"
                required
              />
            </div>
          </div>

          {!forgotMode && (
            <div>
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Credentials Password</label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setFeedback(null);
                    }}
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-505" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 transition outline-none"
                  required
                />
              </div>
            </div>
          )}

          {/* Action trigger button */}
          <button
            type="submit"
            className="w-full mt-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:brightness-110 active:scale-[0.98] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-500/10 text-sm"
          >
            {forgotMode ? "Request Recovery Link" : isLogin ? "Launch Squad Hub" : "Confirm & Launch Squad"}
            <ArrowRight className="w-4.5 h-4.5" />
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="grow h-px bg-slate-800"></div>
          <span className="text-[10px] text-slate-600 font-extrabold uppercase tracking-widest whitespace-nowrap">
            or connect with
          </span>
          <div className="grow h-px bg-slate-800"></div>
        </div>

        {/* Social Authentication mock logins */}
        <div className="grid grid-cols-2 gap-3.5 text-center text-xs">
          <button
            onClick={() => login("google-manager@gmail.com", "Google Red Devils", "Germany")}
            className="border border-slate-800 bg-slate-900/50 hover:bg-slate-850 py-3 rounded-xl font-bold cursor-pointer transition flex items-center justify-center gap-1.5"
          >
            Google
          </button>
          <button
            onClick={() => login("apple-manager@icloud.com", "Apple Wanderers", "Brazil")}
            className="border border-slate-800 bg-slate-900/50 hover:bg-slate-850 py-3 rounded-xl font-bold cursor-pointer transition flex items-center justify-center gap-1.5"
          >
            Apple ID
          </button>
        </div>

        {/* Toggle option */}
        <div className="text-center mt-2.5">
          {forgotMode ? (
            <button
              onClick={() => {
                setForgotMode(false);
                setFeedback(null);
              }}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
            >
              &larr; Return to Sign In Screen
            </button>
          ) : (
            <p className="text-xs text-slate-450 leading-normal">
              {isLogin ? "New to World Cup Fantasy?" : "Already registered your details?"}
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setFeedback(null);
                }}
                className="text-emerald-400 font-bold ml-1.5 hover:text-emerald-350 transition hover:underline"
              >
                {isLogin ? "Sign Up Free" : "Log In Here"}
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}
