import { useState, useEffect } from 'react';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import Uploader from './components/Uploader';
import Chat from './components/Chat';

function App() {
  const [user, setUser] = useState(null);
  const [documentId, setDocumentId] = useState(null); // the active uploaded document
  const [documentTitle, setDocumentTitle] = useState('');
  const [registrationOpen, setRegistrationOpen] = useState(true); // assume open until /api/me answers

  // on load, ask "who am I?" and whether sign-up is open
  useEffect(() => {
    fetch('/api/me', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        setUser(data.user);
        setRegistrationOpen(data.registrationOpen);
      });
  }, []);

  // after login (including after a reload), re-select the most recent document so its chat history loads
  useEffect(() => {
    if (!user) return;
    fetch('/api/documents', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (data.documents && data.documents.length) {
          setDocumentId(data.documents[0].id);
          setDocumentTitle(data.documents[0].title);
        }
      });
  }, [user]);

  async function logout() {
    await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
    setDocumentId(null);
    setDocumentTitle('');
  }

  if (user) {
    // LOGGED IN: upload + chat
    return (
      <main>
        <p>
          Hi, {user.name}! <button onClick={logout}>Log out</button>
        </p>
        <Uploader
          onUploaded={(id, title) => {
            setDocumentId(id);
            setDocumentTitle(title);
          }}
          currentTitle={documentTitle}
        />
        <Chat documentId={documentId} />
      </main>
    );
  }

  // LOGGED OUT: the forms
  return (
    <main>
      <h2>Create an account</h2>
      {/* closed on the live site -> the form shows but is disabled */}
      <RegisterForm onLoggedIn={setUser} disabled={!registrationOpen} />
      <h2>Or log in</h2>
      <LoginForm onLoggedIn={setUser} />
    </main>
  );
}

export default App;
