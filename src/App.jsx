import { useLayoutEffect, useRef } from "react";
import { cv, email, interests, profiles, selected, story } from "./data/cv-data.js";
import { mountStory } from "./motion/scene.js";
import { chapters } from "./motion/travel.js";

const readingCV = new URLSearchParams(location.search).has("cv");
const entry = location.hash.slice(1);
const returnTo = selected.some(item => item.id === entry) ? "awards" : entry;
const storyURL = chapters.includes(returnTo) ? `/#${returnTo}` : "/";

function Links({ items }) {
  return (
    <div className="links">
      {Object.entries(items).map(([label, href]) => (
        <a key={label} href={href}>{label}<span aria-hidden="true">{href.startsWith("?") ? " →" : " ↗"}</span></a>
      ))}
    </div>
  );
}

function CV() {
  return (
    <main className="cv" id="contact">
      <h1>Geunhyoung (Aiden)&nbsp;Kim</h1>
      <p>{interests}</p>
      <Links items={{ [email]: `mailto:${email}`, ...profiles }} />
      {Object.entries(cv).map(([heading, entries]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <ul>
            {entries.map(({ id, title, date, credit, detail, results, links }) => (
              <li key={title} id={id} tabIndex={id ? -1 : undefined}>
                <h3>{title}</h3>
                <small>{date}</small>
                {credit && <p className="credit">{credit}</p>}
                {detail && <p>{detail}</p>}
                {results?.map(({ caption, rows, note }) => (
                  <table key={caption}>
                    <caption>{caption}</caption>
                    <tbody>
                      {rows.map(([metric, value]) => (
                        <tr key={metric}><th scope="row">{metric}</th><td>{value}</td></tr>
                      ))}
                    </tbody>
                    {note && <tfoot><tr><td colSpan={2}>{note}</td></tr></tfoot>}
                  </table>
                ))}
                {links && <Links items={links} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <a href={storyURL}>← Back to the story</a>
    </main>
  );
}

function Story() {
  const root = useRef(null);
  useLayoutEffect(() => mountStory(root.current), []);

  return (
    <main ref={root} className="story" id="home">
      <canvas aria-hidden="true" />
      <div className="art" aria-hidden="true">
        <span className="token">token</span>
        <div className="machines"><span>DGX Spark · Prefill</span><span>Mac Studio · Decode</span></div>
        <span className="state">KV cache + recurrent state</span>
        <div className="documents"><span>Invention</span><span>Prior art</span></div>
      </div>
      <section className="intro">
        <h1>Aiden Kim</h1>
        <p>{story.intro}</p>
        <a className="scroll" href="#research" aria-label="Scroll to research">↓</a>
      </section>
      {["research", "systems", "pathtent"].map(id => {
        const { label, title, question, text, note, links } = story[id];
        return (
          <div id={id} key={id} tabIndex={-1}>
            <section className="chapter">
              <small><span>{label}</span></small>
              <h2><span>{title}</span></h2>
              {question && <p className="question">{question}</p>}
              <div className="answer">
                <p>{text}</p>
                <p className="note">{note}</p>
                <Links items={links} />
              </div>
            </section>
          </div>
        );
      })}
      <div id="awards" tabIndex={-1}>
        <section className="awards">
          <h2>Selected work</h2>
          <ul>
            {selected.map(({ id, title, detail }) => (
              <li key={id}>
                <a href={`?cv#${id}`}>{title}<small>{detail}</small><span aria-hidden="true">→</span></a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div id="contact" tabIndex={-1}>
        <section className="contact">
          <h2>Aiden Kim</h2>
          <a href={`mailto:${email}`}>{email}</a>
          <Links items={{ ...profiles, CV: "?cv#contact" }} />
          <a className="scroll" href="#home" aria-label="Back to top">↑</a>
        </section>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <>
      <header>
        <a href={readingCV ? storyURL : "#home"}>
          {readingCV ? "← Story" : <>KAIST<span> MLAI Lab</span></>}
        </a>
        <nav>
          <a href="/#research">Research</a>
          <a href="/#pathtent">Pathtent</a>
          <a href="?cv" aria-current={readingCV ? "page" : undefined}>CV</a>
          <a href={`mailto:${email}`}>Email ↗</a>
        </nav>
      </header>
      {readingCV ? <CV /> : <Story />}
    </>
  );
}
