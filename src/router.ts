// Mini-"Router": Welche Seite gezeigt wird, steht in der Adresse hinter dem #,
// z. B. ".../#/lektion/k01-grundlagen%2Fu01-ueberblick%2Fl01-baugruppen".
// Das #-Verfahren funktioniert auf jedem einfachen Webspace ohne Server-Einstellungen.
import { useEffect, useState } from 'react';

export type Route =
  | { seite: 'pfad' }
  | { seite: 'lektion'; key: string }
  | { seite: 'wiederholen' }
  | { seite: 'statistik' }
  | { seite: 'einstellungen' };

export function parseHash(hash: string): Route {
  const teile = hash.replace(/^#\/?/, '').split('/');
  if (teile[0] === 'lektion' && teile[1]) return { seite: 'lektion', key: decodeURIComponent(teile[1]) };
  if (teile[0] === 'wiederholen') return { seite: 'wiederholen' };
  if (teile[0] === 'statistik') return { seite: 'statistik' };
  if (teile[0] === 'einstellungen') return { seite: 'einstellungen' };
  return { seite: 'pfad' };
}

export function routeToHash(route: Route): string {
  switch (route.seite) {
    case 'lektion':
      return `#/lektion/${encodeURIComponent(route.key)}`;
    case 'pfad':
      return '#/';
    default:
      return `#/${route.seite}`;
  }
}

/** Aktuelle Seite; aktualisiert sich, wenn sich die Adresse ändert (auch per Zurück-Taste). */
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(route: Route) {
  window.location.hash = routeToHash(route);
}
