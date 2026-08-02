import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { AntiRecordModal } from './components/AntiRecordModal';
import { ModelPublicProfileModal } from './components/ModelPublicProfileModal';
import { AgeGateView } from './views/AgeGateView';
import { RegisterView } from './views/RegisterView';
import { ExploreView } from './views/ExploreView';
import { LiveRoomView } from './views/LiveRoomView';
import { PrivateChatView } from './views/PrivateChatView';
import { WalletView } from './views/WalletView';
import { ModelDashboardView } from './views/ModelDashboardView';
import { AdminPanelView } from './views/AdminPanelView';
import { ProfileView } from './views/ProfileView';
import { BroadcastStudioView } from './views/BroadcastStudioView';
import { MessagesInboxView } from './views/MessagesInboxView';

const MainContent: React.FC = () => {
  const { currentTab, viewingModelProfile, setViewingModelProfile } = useApp();

  if (currentTab === 'age_gate') {
    return <AgeGateView />;
  }

  if (currentTab === 'register') {
    return <RegisterView />;
  }

  return (
    <div className="min-h-screen bg-black text-[#e5e2e3]">
      <Navbar />
      <main className="animate-fade-in">
        {currentTab === 'explore' && <ExploreView />}
        {currentTab === 'live_room' && <LiveRoomView />}
        {currentTab === 'broadcast_studio' && <BroadcastStudioView />}
        {currentTab === 'private_chat' && <MessagesInboxView />}
        {currentTab === 'messages_inbox' && <MessagesInboxView />}
        {currentTab === 'wallet' && <WalletView />}
        {currentTab === 'model_dashboard' && <ModelDashboardView />}
        {currentTab === 'admin_panel' && <AdminPanelView />}
        {currentTab === 'profile' && <ProfileView />}
      </main>
      <AntiRecordModal />

      {/* Public Model Profile Modal */}
      {viewingModelProfile && (
        <ModelPublicProfileModal
          model={viewingModelProfile}
          onClose={() => setViewingModelProfile(null)}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
