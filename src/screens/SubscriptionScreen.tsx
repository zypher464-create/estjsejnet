/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useFantasy } from "../context/FantasyContext";
import { Sparkles, Check, Star, Shield, Users, AlertCircle, HelpCircle, Landmark, CreditCard, CheckCircle2, X } from "lucide-react";

export default function SubscriptionScreen() {
  const { user, upgradeToPro, cancelPro } = useFantasy();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");

  // Mock payment modal triggers
  const [showCheckoutModal, setShowCheckoutModal] = useState<boolean>(false);
  const [checkoutPlanName, setCheckoutPlanName] = useState<string>("");
  const [checkoutPrice, setCheckoutPrice] = useState<string>("");

  // Payment form fields
  const [cardNumber, setCardNumber] = useState<string>("");
  const [expiry, setExpiry] = useState<string>("");
  const [cvv, setCvv] = useState<string>("");
  const [checkoutFeedback, setCheckoutFeedback] = useState<string | null>(null);

  const handleOpenCheckout = (planName: string, price: string) => {
    setCheckoutPlanName(planName);
    setCheckoutPrice(price);
    setCardNumber("");
    setExpiry("");
    setCvv("");
    setCheckoutFeedback(null);
    setShowCheckoutModal(true);
  };

  const handleExecutePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.length < 16 || expiry.length < 4 || cvv.length < 3) {
      setCheckoutFeedback("⚠️ Invalid payment credentials. Please complete all fields with mock integers.");
      return;
    }

    setCheckoutFeedback("⏳ Verifying transaction with sports-ledger servers...");
    
    setTimeout(() => {
      upgradeToPro(billingCycle);
      setCheckoutFeedback("🎉 Payment succeeded! Your manager pass has been promoted to World Cup Fantasy PRO!");
      setTimeout(() => {
        setShowCheckoutModal(false);
      }, 1500);
    }, 1500);
  };

  const proFeatures = [
    "100% Ad-Free UI Experience",
    "Advanced Player Analytics & xG projections",
    "Live Player Push Alerts & Lineup warnings",
    "Unlimited Global & Private Pool Memberships",
    "Extra Wildcard Chip (PRO exclusive)",
    "Customizable Visual Team Kits & Jersey themes"
  ];

  return (
    <div className="flex flex-col gap-8 py-8 px-4 md:px-12 max-w-5xl mx-auto w-full font-sans text-slate-200">
      
      {/* Active PRO alert banner if already upgraded */}
      {user.isPro && (
        <div className="bg-gradient-to-r from-amber-500/20 to-yellow-600/10 border border-amber-500/30 text-amber-300 p-5 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-amber-400 fill-amber-400 shrink-0" />
            <div>
              <h3 className="font-bold text-sm">✨ You are a World Cup Fantasy PRO Member!</h3>
              <p className="text-xs text-slate-400 leading-normal mt-0.5">
                All premium analytical statistics, ad-free screens, extra wildcard chips, and customized kits are fully unlocked for you.
              </p>
            </div>
          </div>
          <button
            onClick={cancelPro}
            className="text-xs font-bold border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 py-2 px-4 rounded-xl cursor-pointer transition select-none"
          >
            Cancel Subscription Pass
          </button>
        </div>
      )}

      {/* Main Premium Hero Title Banner */}
      <div className="flex flex-col items-center text-center gap-2 max-w-2xl mx-auto py-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 ring-1 ring-amber-500/35 rounded-full text-amber-400 animate-pulse">
          <TrophyIcon className="w-4 h-4 fill-current" />
          <span className="text-[10px] font-black tracking-widest uppercase font-mono">Premium Manager Toolkit</span>
        </div>
        
        <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white mt-1.5 leading-none">
          🏆 Upgrade to World Cup Fantasy PRO
        </h2>
        
        <p className="text-xs md:text-sm text-slate-400 max-w-lg leading-relaxed mt-2">
          Manage smarter. Build stronger. Dominate global leaderboards with automated assistant scout reports, advanced statistics, and no limit pool joinings.
        </p>
      </div>

      {/* Check list visual benefits grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
        {proFeatures.map((feat, idx) => (
          <div key={idx} className="flex items-center gap-3 text-xs md:text-sm">
            <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0 border border-emerald-500/10">
              <Check className="w-4 h-4" />
            </div>
            <span className="font-medium text-slate-300">{feat}</span>
          </div>
        ))}
      </div>

      {/* Monthly / Yearly Billing Toggle */}
      <div className="flex flex-col items-center gap-2 py-2">
        <div className="flex items-center bg-slate-950 p-1.5 border border-slate-850 rounded-2xl relative">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`py-2 px-5 rounded-xl text-xs font-bold transition select-none cursor-pointer ${
              billingCycle === "monthly" ? "bg-slate-900 text-white shadow" : "text-slate-500 hover:text-slate-350"
            }`}
          >
            Monthly Pass
          </button>

          <button
            onClick={() => setBillingCycle("yearly")}
            className={`py-2 px-5 rounded-xl text-xs font-bold transition select-none cursor-pointer ${
              billingCycle === "yearly" ? "bg-emerald-500 text-white shadow" : "text-slate-500 hover:text-slate-350"
            }`}
          >
            Yearly Pass
          </button>

          {/* Save sticker floating badge */}
          <span className="absolute -top-3.5 -right-6 bg-amber-400 text-slate-950 text-[9px] font-black uppercase py-0.5 px-2 rounded-full tracking-wider animate-bounce select-none">
            Save 40%
          </span>
        </div>
      </div>

      {/* PRICING PLANS CARDS SPLITS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        
        {/* Card 1: Tournament Only (One-time payment) */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between gap-6 shadow-md hover:border-slate-700 transition relative">
          
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-sans">Single Tournament</span>
              <span className="text-[10px] bg-slate-950 border border-slate-850 text-slate-400 font-bold px-2 py-1 rounded">One-time payment</span>
            </div>
            
            <h3 className="text-xl font-bold text-slate-150 mt-1">Tournament Only</h3>
            <p className="text-3xl font-black text-white mt-1 font-mono">€9.99</p>
            <p className="text-xs text-slate-500 font-medium leading-none">Valid for length of World Cup 2026</p>
          </div>

          <div className="border-t border-slate-950/60 pt-4 flex flex-col gap-3 text-xs text-slate-400 leading-normal">
            <p className="font-bold uppercase tracking-wider text-[10px] text-slate-500 mb-1">Includes:</p>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Full ad-free experience</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Advanced telemetry player statistics</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Basic live status alerts</span>
            </div>
          </div>

          <button
            onClick={() => handleOpenCheckout("Tournament Only", "€9.99")}
            disabled={user.isPro}
            className="w-full py-3.5 rounded-xl bg-slate-950 hover:bg-slate-1000 border border-slate-850/80 text-white font-bold text-xs transition cursor-pointer text-center select-none uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {user.isPro ? "Upgraded" : "Buy Tournament Pass"}
          </button>

        </div>

        {/* Card 2: Season Pass (Reccuring subscription) banner */}
        <div className="bg-slate-900 border-2 border-amber-500/40 rounded-3xl p-6 flex flex-col justify-between gap-6 shadow-xl relative overflow-hidden bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-950/10 via-slate-900 to-slate-900">
          <div className="absolute right-4 top-4 bg-amber-400 text-slate-950 font-black text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1.5 animate-pulse select-none">
            <Sparkles className="w-3 h-3 fill-current" />
            Most Popular
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest font-sans">Premium Season Pass</span>
              <h3 className="text-xl font-bold text-slate-100 mt-1">Full Season Pass</h3>
            </div>
            
            <p className="text-3xl font-black text-white mt-1 font-mono">
              {billingCycle === "yearly" ? "€35.99" : "€4.99"}
              <span className="text-xs text-slate-400 font-normal ml-1">
                {billingCycle === "yearly" ? "/year" : "/month"}
              </span>
            </p>
            <p className="text-xs text-slate-500 font-medium leading-none">
              {billingCycle === "yearly" ? "Billed annually • Save 40% absolute" : "Cancel any time with zero penalty"}
            </p>
          </div>

          <div className="border-t border-slate-950/60 pt-4 flex flex-col gap-3 text-xs text-slate-400 leading-normal">
            <p className="font-bold uppercase tracking-wider text-[10px] text-amber-400 mb-1">Includes everything in Tournament, plus:</p>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Unlimited Private & Country Pools</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 font-bold" />
              <span className="text-amber-300 font-semibold">Extra Custom Wildcard Chip (PRO exclusive)</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>All historical past statistics logs</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>24/7 Priority Manager support lines</span>
            </div>
          </div>

          <button
            onClick={() => handleOpenCheckout("Premium Season Pass", billingCycle === "yearly" ? "€35.99" : "€4.99")}
            disabled={user.isPro}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs transition cursor-pointer text-center select-none shadow hover:brightness-110 uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {user.isPro ? "Upgraded" : "Start Free Trial"}
          </button>

        </div>

      </div>

      {/* Trust Rating Bar metrics */}
      <div className="bg-slate-950/45 p-5 rounded-2xl border border-slate-850/60 flex flex-col md:flex-row items-center justify-around gap-6 text-center text-xs text-slate-450 select-none">
        <div>
          <div className="flex items-center justify-center gap-1.5 text-amber-404">
            <Star className="w-4.5 h-4.5 fill-current text-amber-400" />
            <Star className="w-4.5 h-4.5 fill-current text-amber-400" />
            <Star className="w-4.5 h-4.5 fill-current text-amber-400" />
            <Star className="w-4.5 h-4.5 fill-current text-amber-400" />
            <Star className="w-4.5 h-4.5 fill-current text-amber-400" />
            <span className="font-extrabold text-white text-sm ml-1">4.9 Rating</span>
          </div>
          <p className="mt-1 leading-none text-[10px]">Trusted by global coaches</p>
        </div>

        <div className="h-6 w-px bg-slate-900 hidden md:block"></div>

        <div>
          <p className="text-base font-black text-white leading-none">500,000+ Managers</p>
          <p className="mt-1 leading-none text-[10px] mt-1.5">Actively competing leagues</p>
        </div>

        <div className="h-6 w-px bg-slate-900 hidden md:block"></div>

        <div>
          <p className="text-base font-black text-white leading-none">Available in 120+ Countries</p>
          <p className="mt-1 leading-none text-[10px] mt-1.5">Localized currency setups</p>
        </div>
      </div>

      {/* PAYMENT MODAL (Simulated interactive checkout checkout) */}
      {showCheckoutModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in font-sans">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative text-slate-200">
            {/* Header banner */}
            <div className="bg-amber-950/40 p-5 border-b border-amber-900/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-400" />
                <div>
                  <h4 className="font-bold text-sm text-white">PRO Secure Checkout</h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{checkoutPlanName} ({checkoutPrice})</p>
                </div>
              </div>
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content checkout form */}
            <form onSubmit={handleExecutePayment} className="p-5 flex flex-col gap-4">
              
              {checkoutFeedback && (
                <div className={`p-3 rounded-xl text-[10px] font-bold leading-normal ${
                  checkoutFeedback.includes("succeeded") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border border-red-500/20 text-red-400"
                }`}>
                  {checkoutFeedback}
                </div>
              )}

              <div className="flex flex-col gap-3 text-xs">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-505 tracking-wider">Credit Card Number</label>
                  <input
                    type="text"
                    onChange={(e) => setCardNumber(e.target.value)}
                    value={cardNumber}
                    placeholder="4111 2222 3333 4444"
                    maxLength={16}
                    className="w-full bg-slate-950 border border-slate-850 focus:border-amber-500 rounded-xl py-2.5 px-3.5 transition outline-none font-mono tracking-widest mt-1 text-slate-105"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-550 tracking-wider">Expiration Date</label>
                    <input
                      type="text"
                      onChange={(e) => setExpiry(e.target.value)}
                      value={expiry}
                      placeholder="MMYY"
                      maxLength={4}
                      className="w-full bg-slate-950 border border-slate-850 focus:border-amber-500 rounded-xl py-2.5 px-3.5 transition outline-none font-mono tracking-widest mt-1 text-slate-105 text-center"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-505 tracking-wider">Secure Cvv</label>
                    <input
                      type="password"
                      onChange={(e) => setCvv(e.target.value)}
                      value={cvv}
                      placeholder="•••"
                      maxLength={3}
                      className="w-full bg-slate-950 border border-slate-850 focus:border-amber-500 rounded-xl py-2.5 px-3.5 transition outline-none font-mono tracking-widest mt-1 text-slate-105 text-center"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Tally parameters list */}
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-850 text-xs flex flex-col gap-2 font-sans">
                <div className="flex justify-between items-center text-slate-400">
                  <span>Pass Rate base:</span>
                  <span className="font-bold">{checkoutPrice}</span>
                </div>
                <div className="flex justify-between items-center text-slate-400">
                  <span>Authorized VAT tax:</span>
                  <span className="font-bold">€0.00 (exempted)</span>
                </div>
                <div className="flex justify-between items-center border-t border-slate-850/80 pt-2 text-white">
                  <span className="font-medium">Total Charge:</span>
                  <span className="font-black text-amber-400">{checkoutPrice}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-900 py-3 rounded-xl font-bold cursor-pointer transition text-center select-none shadow text-xs uppercase tracking-wider"
              >
                Complete Payment & Upgrade Setup
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// Inline fallback icon helper for completeness
function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34" />
      <path d="M12 2a6 6 0 0 1 6 6v1a6 6 0 0 1-12 0V8a6 6 0 0 1 6-6Z" />
    </svg>
  );
}
