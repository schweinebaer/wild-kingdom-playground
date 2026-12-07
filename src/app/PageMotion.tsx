import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { startPage } from '../motion';

/** Sits at the end of every page. When the page is on screen it starts the motion layer for it (src/motion), and stops it when the page goes away. */
export function PageMotion() {
  // back / forward returns to where one was on that page; an address typed by hand (it carries no history state) starts at the top like a link
  const back = useNavigationType() === 'POP' && typeof history !== 'undefined' && history.state != null, key = useLocation().key;
  useLayoutEffect(() => startPage({ back, key }), []);   // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
