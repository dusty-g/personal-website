import Head from 'next/head';
import Link from 'next/link';
import Nav from '../../components/nav';
import essays from '../../utils/rule30Essays.json';

export default function Rule30Series() {
  const ordered = [...essays].reverse();
  return (
    <>
      <Head>
        <title>Rule 30 Research | Dusty Galindo</title>
        <meta name="description" content="Computational essays and Lean proofs submitted to the Wolfram Institute Rule 30 Prize." />
      </Head>
      <Nav />
      <main className="series">
        <Link href="/blog">← Blog</Link>
        <h1>Rule 30 Research</h1>
        <p>Computational essays from my work with OpenAI Codex on what happens when Rule 30 starts from a single black cell. Each essay links to its original Wolfram notebook and Lean source.</p>
        <p>These are partial results. They do not settle whether the center column eventually repeats.</p>
        <p><Link href="/blog/rule30-poetry">The Poetry of Rule 30</Link></p>
        <p><Link href="/blog/rule30-map-of-the-wall">A map of the wall</Link>: how proofs about Rule 30 fail, and how to test yours before you believe it.</p>
        {[[true, 'In the Prize Kit'], [false, 'Submitted, not yet in the Prize Kit']].filter(([kit]) => ordered.some((essay) => essay.kit === kit)).map(([kit, label]) => (
          <section key={label}>
            <h2>{label}</h2>
            <ol>
              {ordered.filter((essay) => essay.kit === kit).map((essay) => (
                <li key={essay.id}>
                  <Link href={`/blog/${essay.slug}`}>{essay.title}</Link>
                  <p className="summary">{essay.description}</p>
                  <time dateTime={essay.date}>{essay.date}</time>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </main>
      <style jsx>{`
        .series { max-width: 47rem; margin: auto; padding: 1.5rem 1.25rem 3rem; line-height: 1.6; }
        h1 { font-size: clamp(2rem, 6vw, 3.15rem); line-height: 1.1; margin: .8rem 0; }
        h2 { margin-top: 2rem; }
        ol { list-style: none; padding: 0; }
        li { border-top: 1px solid #cfd1be; padding: .75rem 0; }
        .summary { margin: .2rem 0 .35rem; }
        time { display: block; color: #50554b; font-size: .85rem; }
      `}</style>
    </>
  );
}
