import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import Translate from './components/Translate'
import ProtectedRoute from './components/ProtectedRoute'
import FilesPanel from './components/FilesPanel'
import FileView from './components/FileView'
import './App.css'
import FileAdd from './components/FileAdd'

function App() {
  const accessToken = sessionStorage.getItem('access_token') || localStorage.getItem('access_token');

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/translate" element={
          <ProtectedRoute>
            <Translate />
          </ProtectedRoute>
        } />
        <Route path="/translate/page/:pageId" element={
          <ProtectedRoute>
            <Translate />
          </ProtectedRoute>
        } />
        <Route path="/" element={
          accessToken ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
        } />
        <Route path="/files" element={
          <ProtectedRoute>
            <FilesPanel />
          </ProtectedRoute>
        } />
        <Route path="/files/:fileId" element={
          <ProtectedRoute>
            <FileView />
          </ProtectedRoute>
        } />

        <Route path="/files/add" element={
          <ProtectedRoute>
            <FileAdd />
          </ProtectedRoute>
        } /> 
        

      </Routes>
    </Router>
  );
}

export default App
