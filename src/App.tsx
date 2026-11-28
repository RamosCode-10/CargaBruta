import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useUserStore } from './store/useUserStore';
import Layout from './pages/Layout';
import Home from './pages/Home';
import Workout from './pages/Workout';
import Progress from './pages/Progress';
import Profile from './pages/Profile';
import Onboarding from './pages/Onboarding';
import Hydration from './pages/Hydration';
import CreateWorkout from './pages/CreateWorkout';
import Privacy from './pages/Privacy';
import Achievements from './pages/Achievements';
import Donation from './pages/Donation';
import WorkoutSummary from './pages/WorkoutSummary'; // <-- Import da nova tela

function App() {
  const isOnboarded = useUserStore((state) => state.isOnboarded);

  if (!isOnboarded) {
    return <Onboarding />;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Rotas com Menu Inferior */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="create-workout" element={<CreateWorkout />} />
          <Route path="progress" element={<Progress />} />
          <Route path="profile" element={<Profile />} />
          <Route path="hydration" element={<Hydration />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="donation" element={<Donation />} />
        </Route>

        {/* Rotas em Tela Cheia (Sem Menu) */}
        <Route path="/workout" element={<Workout />} />
        <Route path="/workout-summary" element={<WorkoutSummary />} /> {/* <-- Nova rota */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
