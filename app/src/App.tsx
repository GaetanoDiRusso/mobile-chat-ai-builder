import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import BuildInfoPage from './pages/BuildInfoPage';
import HealthPage from './pages/HealthPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="build-info" element={<BuildInfoPage />} />
        <Route path="health" element={<HealthPage />} />
      </Route>
    </Routes>
  );
}

export default App;

