//app starter ikke vis varabel mangler
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'PostgreSQL-forbindelse, fx postgres://directus:<password>@localhost:5432/directus'
	},
	DIRECTUS_URL: { description: 'Offentlig adresse på d9 – bruges til billed-URLs (/assets/<id>)' }
});
