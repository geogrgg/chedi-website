/** Everything that runs on every page. The order matters: first the place, then what is drawn there. */
import './place'; import './opening'; import './table'; import './scenes'; import './menu'; import './petals'; import './sound'; import './page-parts'; import './router';
clearTimeout((window as unknown as { __late?: number }).__late);
