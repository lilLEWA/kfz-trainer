// Wählt anhand der Adresse den passenden Bildschirm aus.
import { useRoute } from './router';
import { LessonScreen } from './screens/LessonScreen';
import { PathScreen } from './screens/PathScreen';
import { ReviewScreen } from './screens/ReviewScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StatsScreen } from './screens/StatsScreen';

export function App() {
  const route = useRoute();
  switch (route.seite) {
    case 'lektion':
      // key={…}: Beim Wechsel zu einer anderen Lektion wird der Bildschirm komplett neu aufgebaut.
      return <LessonScreen key={route.key} lessonKey={route.key} />;
    case 'wiederholen':
      return <ReviewScreen />;
    case 'statistik':
      return <StatsScreen />;
    case 'einstellungen':
      return <SettingsScreen />;
    default:
      return <PathScreen />;
  }
}
