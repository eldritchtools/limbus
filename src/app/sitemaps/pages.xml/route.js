import { buildUrlSet, SITE_URL } from "@/app/lib/sitemapHelper";

export async function GET() {
    const today = new Date().toISOString().split('T')[0];

    const urls = [
        { loc: `${SITE_URL}/`, lastmod: today },
        { loc: `${SITE_URL}/builds`, lastmod: today },
        { loc: `${SITE_URL}/md-plans`, lastmod: today },
        { loc: `${SITE_URL}/collections`, lastmod: today },
        { loc: `${SITE_URL}/identities`, lastmod: today },
        { loc: `${SITE_URL}/egos`, lastmod: today },
        { loc: `${SITE_URL}/rankings`, lastmod: today },
        { loc: `${SITE_URL}/timers`, lastmod: today },
        { loc: `${SITE_URL}/encounters`, lastmod: today },
        { loc: `${SITE_URL}/achievements`, lastmod: today },
        { loc: `${SITE_URL}/gifts`, lastmod: today },
        { loc: `${SITE_URL}/fusions`, lastmod: today },
        { loc: `${SITE_URL}/theme-packs`, lastmod: today },
        { loc: `${SITE_URL}/md-events`, lastmod: today },
        { loc: `${SITE_URL}/universal`, lastmod: today },
        { loc: `${SITE_URL}/daily-random`, lastmod: today },
        { loc: `${SITE_URL}/training-calc`, lastmod: today },
        { loc: `${SITE_URL}/team-solver`, lastmod: today },
        { loc: `${SITE_URL}/team-randomizer`, lastmod: today },
        { loc: `${SITE_URL}/floor-planner`, lastmod: today },
        { loc: `${SITE_URL}/about`, lastmod: today },
        { loc: `${SITE_URL}/guide`, lastmod: today },
        { loc: `${SITE_URL}/acknowledgements`, lastmod: today },
        { loc: `${SITE_URL}/team-draft`, lastmod: today },
        { loc: `${SITE_URL}/artwork-guesser`, lastmod: today },
        { loc: `${SITE_URL}/voiceline-guesser`, lastmod: today },
        { loc: `${SITE_URL}/creators`, lastmod: today },
        { loc: `${SITE_URL}/clash-arena`, lastmod: today },
        { loc: `${SITE_URL}/gms-explorer`, lastmod: today },
        { loc: `${SITE_URL}/shadow-guesser`, lastmod: today },
        { loc: `${SITE_URL}/community-trivia`, lastmod: today },
        { loc: `${SITE_URL}/idle-sim`, lastmod: today },
        { loc: `${SITE_URL}/lunacy-calc`, lastmod: today },
        { loc: `${SITE_URL}/schema-tools`, lastmod: today },
        { loc: `${SITE_URL}/synergies`, lastmod: today },
    ];

    return new Response(buildUrlSet(urls), {
        headers: {
            'Content-Type': 'application/xml',
            'Cache-Control': 'public, max-age=86400',
        },
    });
}
