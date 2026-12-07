import { createRoot } from 'react-dom/client';
import { createHashRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from './app/routes';
import { setRouter } from './app/navigation';
import './styles/index.css';

history.scrollRestoration = 'manual';   // the motion layer puts the scroll position back itself (src/motion/index.ts)
const router = createHashRouter(routes);
setRouter(router);
createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />);
