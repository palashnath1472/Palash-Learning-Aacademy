import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import {AuthProvider} from './context/AuthContext.tsx';
import {LessonProgressProvider} from './context/LessonProgressContext.tsx';
import {LessonVideosProvider} from './context/LessonVideosContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AuthProvider>
      <LessonProgressProvider>
        <LessonVideosProvider>
          <App />
        </LessonVideosProvider>
      </LessonProgressProvider>
    </AuthProvider>
  </ErrorBoundary>
);
