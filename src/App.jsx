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

function Comparison({ caption, columns, rows, note }) {
  return (
    <table>
      <caption>{caption}</caption>
      {columns && <thead><tr>{columns.map(text => <th key={text} scope="col">{text}</th>)}</tr></thead>}
      <tbody>
        {rows.map(([metric, ...values]) => (
          <tr key={metric}><th scope="row">{metric}</th>{values.map((value, i) => <td key={i}>{value}</td>)}</tr>
        ))}
      </tbody>
      {note && <tfoot><tr><td colSpan={columns?.length ?? 2}>{note}</td></tr></tfoot>}
    </table>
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
                {results?.map(result => <Comparison key={result.caption} {...result} />)}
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
        <div className="channels">
          <span>Selected · exact</span>
          <span>Rest · estimated</span>
        </div>
        <div className="machines"><span>DGX Spark · Prefill</span><span>Mac Studio · Decode</span></div>
        <span className="state">KV cache +<br />recurrent state</span>
      </div>
      <section className="intro">
        <h1>Aiden Kim</h1>
        <p>{story.intro}</p>
        <a className="scroll" href="#research" aria-label="Scroll to research">↓</a>
      </section>
      {["research", "systems", "pathtent"].map(id => {
        const { label, title, question, results, text, examples, note, links } = story[id];
        return (
          <div id={id} key={id} tabIndex={-1}>
            <section className="chapter">
              <div className="heading">
                <small>{label}</small>
                <h2>{title}</h2>
              </div>
              {question && <p className="question">{question}</p>}
              <div className="answer">
                {results?.map(result => <Comparison key={result.caption} {...result} />)}
                {text && <p>{text}</p>}
                {examples && (
                  <div className="searches">
                    {examples.map(({ kind, query, result, language, reason }) => (
                      <div key={kind}>
                        <small>{kind} · Example</small>
                        <p>{query} → <span lang={language}>{result}</span></p>
                        {reason}
                      </div>
                    ))}
                  </div>
                )}
                {note && <p className="note">{note}</p>}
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
        {!readingCV && <button type="button" className="ambient" aria-label="Pause ambient motion" />}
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
