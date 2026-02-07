import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Library from './components/Library/Library';
import Reader from './components/Reader/Reader';
import Notebook from './components/Notebook/Notebook';
import Login from './components/Auth/Login';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans antialiased selection:bg-yellow-200 selection:text-black">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Library />} />
          <Route path="/read/:id" element={<Reader />} />
          <Route path="/notebook" element={<Notebook />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App;
