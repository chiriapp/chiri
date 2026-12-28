import ReactDOM from 'react-dom/client';
import { TrayMenu } from '$components/TrayMenu';
import '$styles/index.css';

const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
const applyDarkMode = () => {
  document.documentElement.classList.toggle('dark', darkModeQuery.matches);
};
applyDarkMode();
darkModeQuery.addEventListener('change', applyDarkMode);

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(rootElement).render(<TrayMenu />);
