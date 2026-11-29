import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useUserStore } from './store/useUserStore';
import { askNotificationPermissionOnce } from './lib/notifications';
import { DEFAULT_WATER_REMINDER, syncWaterReminders } from './lib/waterReminder';
import { DEFAULT_WORKOUT_REMINDER, syncWorkoutReminders } from './lib/workoutReminder';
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
import Contact from './pages/Contact';
import WorkoutReminderPage from './pages/WorkoutReminder';
import EditProfile from './pages/EditProfile';
import WorkoutSummary from './pages/WorkoutSummary';
import SessionDetail from './pages/SessionDetail';
import BackButtonHandler from './BackButtonHandler';

function App() {
  const isOnboarded = useUserStore((state) => state.isOnboarded);
  const waterReminder = useUserStore((state) => state.waterReminder);
  const waterGoal = useUserStore((state) => state.waterGoal);
  const workoutReminder = useUserStore((state) => state.workoutReminder);

  useEffect(() => {
    if (isOnboarded) askNotificationPermissionOnce();
  }, [isOnboarded]);

  useEffect(() => {
    syncWaterReminders(isOnboarded ? waterReminder : DEFAULT_WATER_REMINDER, waterGoal);
  }, [isOnboarded, waterReminder, waterGoal]);

  useEffect(() => {
    syncWorkoutReminders(isOnboarded ? workoutReminder : DEFAULT_WORKOUT_REMINDER);
  }, [isOnboarded, workoutReminder]);

  if (!isOnboarded) {
    return <Onboarding />;
  }

  return (
    <BrowserRouter>
      <BackButtonHandler />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="create-workout" element={<CreateWorkout />} />
          <Route path="progress" element={<Progress />} />
          <Route path="profile" element={<Profile />} />
          <Route path="edit-profile" element={<EditProfile />} />
          <Route path="hydration" element={<Hydration />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="donation" element={<Donation />} />
          <Route path="contact" element={<Contact />} />
          <Route path="workout-reminder" element={<WorkoutReminderPage />} />
          <Route path="session/:id" element={<SessionDetail />} />
        </Route>

        <Route path="/workout" element={<Workout />} />
        <Route path="/workout-summary" element={<WorkoutSummary />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
