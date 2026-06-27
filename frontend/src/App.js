import React from 'react';
import TodoListPage from './pages/TodoListPage';
import TodoDetailPage from './pages/TodoDetailPage';
import './App.css';

function getPage() {
  const path = window.location.pathname;
  if (path === '/todo') return 'detail';
  return 'list';
}

export default function App() {
  const [page, setPage] = React.useState(getPage);

  React.useEffect(() => {
    const handler = () => setPage(getPage());
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  function navigate(path) {
    window.history.pushState({}, '', path);
    setPage(getPage());
  }

  if (page === 'detail') {
    const id = new URLSearchParams(window.location.search).get('id');
    return <TodoDetailPage id={id} navigate={navigate} />;
  }
  return <TodoListPage navigate={navigate} />;
}
