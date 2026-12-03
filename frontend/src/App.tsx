import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import DependencyGraph from './pages/DependencyGraph'
import PullRequests from './pages/PullRequests'
import FlakyTests from './pages/FlakyTests'
import Insights from './pages/Insights'
import ConnectRepo from './pages/ConnectRepo'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="graph" element={<DependencyGraph />} />
        <Route path="pulls" element={<PullRequests />} />
        <Route path="flaky" element={<FlakyTests />} />
        <Route path="insights" element={<Insights />} />
        <Route path="connect" element={<ConnectRepo />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
