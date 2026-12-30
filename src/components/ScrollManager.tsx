import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Scrolls to the `#hash` target, or to the top when the route changes. */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  const previous = useRef(pathname);

  useEffect(() => {
    const changed = previous.current !== pathname;
    previous.current = pathname;
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
      return;
    }
    // Back and forward keep the position the browser restores.
    if (changed && navigation !== "POP") window.scrollTo(0, 0);
  }, [pathname, hash, navigation]);

  return null;
}
