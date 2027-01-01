import { getContent } from '@/lib/data';
import { minText, pkgPath, priceText } from '@/lib/format';
import { guidePath, guides } from '@/lib/guides';
import { siteQuestions } from '@/lib/questions';
import { nav, site } from '@/lib/site';

export const dynamic = 'force-static';
export async function GET() {
  const { packages } = await getContent();
  return new Response(`# ${site.name}

> Tour and travel company in Jinja, Uganda. ${packages.length} tour packages, plus custom itineraries, shuttle services, hotel booking and airport meet and greet. Prices are in US dollars.

Contact: WhatsApp or call ${site.phone}, email ${site.email}. Office: ${site.street}, ${site.city}, Uganda. ${site.landmark}.

## Tour packages

${packages.map((p) => `- [${p.name}](${site.url}${pkgPath(p)}): ${priceText(p)}${p.min_guests ? ` (${minText(p).toLowerCase()})` : ''}. ${p.intro}`).join('\n')}

## Guides

${guides.map((g) => `- [${g.name}](${site.url}${guidePath(g)}): ${g.answer}`).join('\n')}

## Common questions

${siteQuestions(packages).all.map(([q, a]) => `- ${q} ${a}`).join('\n')}

## Other pages

${nav.map(([u, t]) => `- [${t}](${site.url}${u})`).join('\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
