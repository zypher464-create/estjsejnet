/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { FantasyProvider, useFantasy } from "./context/FantasyContext";
import Header from "./components/Header";
import Navigation from "./components/Navigation";
import LandingScreen from "./screens/LandingScreen";
import AuthScreen from "./screens/AuthScreen";
import HomeScreen from "./screens/HomeScreen";
import SquadScreen from "./screens/SquadScreen";
import FixturesScreen from "./screens/FixturesScreen";
import LeaguesScreen from "./screens/LeaguesScreen";
import ProfileScreen from "./screens/ProfileScreen";
import SubscriptionScreen from "./screens/SubscriptionScreen";
import PitchDeckScreen from "./screens/PitchDeckScreen";
import AIScoutScreen from "./screens/AIScoutScreen";

function AppContent() {
  const { user, activeTab } = useFantasy();
  const [passedLanding, setPassedLanding] = useState<boolean>(() => {
    return sessionStorage.getItem("wc_landing_passed") === "true";
  });

  const handleEnterApp = () => {
    setPassedLanding(true);
    sessionStorage.setItem("wc_landing_passed", "true");
  };

  if (!passedLanding) {
    return <LandingScreen onEnterApp={handleEnterApp} isLoggedIn={user.loggedIn} />;
  }

  if (!user.loggedIn) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none pb-20 md:pb-0">

      {/* Universal Top Header */}
      <Header />

      {/* Main Layout Splitting */}
      <div className="flex flex-1 relative">
        
        {/* Navigation Sidebar/Dock */}
        <Navigation />

        {/* Dynamic Display Window */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gradient-to-b from-slate-900/40 to-slate-950">
          {activeTab === "home" && <HomeScreen />}
          {activeTab === "squad" && <SquadScreen />}
          {activeTab === "fixtures" && <FixturesScreen />}
          {activeTab === "leagues" && <LeaguesScreen />}
          {activeTab === "profile" && <ProfileScreen />}
          {activeTab === "subscription" && <SubscriptionScreen />}
          {activeTab === "pitch" && <PitchDeckScreen />}
          {activeTab === "ai-coach" && <AIScoutScreen />}
        </main>

      </div>
    </div>
  );
}

export default function App() {
  return (
    <FantasyProvider>
      <AppContent />
    </FantasyProvider>
  );
}

