import { getEditorial } from '#lib/editorial.js';
import type { PageLoad } from './$types';

// Testdata indtil "editorial" findes i CMS'et.
// Bliver til +page.server.ts med et repository, når data kommer fra databasen.
export const load: PageLoad = () => ({ editorial: getEditorial() });
