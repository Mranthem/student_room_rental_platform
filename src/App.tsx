import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState } from "react";
import { ProfileSetup } from "./components/ProfileSetup";
import { Dashboard } from "./components/Dashboard";
import { ListingBrowser } from "./components/ListingBrowser";
import { CreateListing } from "./components/CreateListing";
import { BookingManager } from "./components/BookingManager";

export default function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'browse' | 'create' | 'bookings'>('dashboard');

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold text-blue-600">StudentStay</h1>
            <Authenticated>
              <nav className="hidden md:flex gap-6">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === 'dashboard' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setCurrentView('browse')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === 'browse' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Browse Rooms
                </button>
                <button
                  onClick={() => setCurrentView('create')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === 'create' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  List Room
                </button>
                <button
                  onClick={() => setCurrentView('bookings')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === 'bookings' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Bookings
                </button>
              </nav>
            </Authenticated>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main className="flex-1">
        <Content currentView={currentView} setCurrentView={setCurrentView} />
      </main>
      
      <Toaster />
    </div>
  );
}

function Content({ currentView, setCurrentView }: { 
  currentView: string; 
  setCurrentView: (view: 'dashboard' | 'browse' | 'create' | 'bookings') => void;
}) {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const profile = useQuery(api.profiles.getCurrentProfile);

  if (loggedInUser === undefined || profile === undefined) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Unauthenticated>
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Find Your Perfect Student Room
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Connect with verified student hosts and landlords. Built by students, for students.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  🏠
                </div>
                <h3 className="font-semibold text-gray-900">Verified Listings</h3>
                <p className="text-sm text-gray-600">All hosts are verified students or trusted landlords</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  ⭐
                </div>
                <h3 className="font-semibold text-gray-900">Peer Reviews</h3>
                <p className="text-sm text-gray-600">Real reviews from fellow students</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  🎁
                </div>
                <h3 className="font-semibold text-gray-900">Rewards</h3>
                <p className="text-sm text-gray-600">Earn points for referrals and reviews</p>
              </div>
            </div>
          </div>
          <SignInForm />
        </div>
      </Unauthenticated>

      <Authenticated>
        {!profile ? (
          <ProfileSetup />
        ) : (
          <>
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'browse' && <ListingBrowser />}
            {currentView === 'create' && <CreateListing />}
            {currentView === 'bookings' && <BookingManager />}
          </>
        )}
      </Authenticated>
    </div>
  );
}
