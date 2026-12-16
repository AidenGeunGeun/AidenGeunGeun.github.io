import { useLayoutEffect, useRef } from "react";
import { aerospace, award, cv, email, interests, profiles, publication, story } from "./data/cv-data.js";
import { mountStory } from "./motion/scene.js";

const readingCV = new URLSearchParams(location.search).has("cv");

function Links({ items }) {
  return (
    <div className="links">
      {Object.entries(items).map(([label, href]) => (
        <a key={label} href={href}>{label}<span aria-hidden="true"> ↗</span></a>
      ))}
    </div>
  );
}

function CV() {
  return (
    <main className="cv">
      <h1>Geunhyoung (Aiden)&nbsp;Kim</h1>
      <p>{interests}</p>
      <Links items={{ [email]: `mailto:${email}`, ...profiles }} />
      {Object.entries(cv).map(([heading, entries]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <ul>
            {entries.map(({ title, date, detail, links }) => (
              <li key={title}>
                <h3>{title}</h3>
                <small>{date}</small>
                <p>{detail}</p>
                {links && <Links items={links} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <a href="/">↑ Back to the story</a>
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
        <div className="documents"><span>Invention</span><span>Prior art</span></div>
      </div>
      <section className="intro">
        <h1>Aiden Kim</h1>
        <p>{story.intro}</p>
        <a className="scroll" href="#research" aria-label="Scroll to research">↓</a>
      </section>
      {["research", "systems", "pathtent"].map(id => {
        const { label, title, question, text } = story[id];
        return (
          <div id={id} key={id} tabIndex={-1}>
            <section className="chapter">
              <small>{label}</small>
              <h2>{title}</h2>
              {question && <p className="question">{question}</p>}
              <div className="answer">
                <p>{text}</p>
                {id === "research" && <Links items={publication} />}
              </div>
            </section>
          </div>
        );
      })}
      <section className="awards">
        <h2>{award.title}</h2>
        <p>{award.detail}</p>
        <ul>
          {aerospace.map(({ date, project }) => (
            <li key={date}><time>{date}</time>{project}</li>
          ))}
        </ul>
      </section>
      <section className="contact">
        <h2>Aiden Kim</h2>
        <a href={`mailto:${email}`}>{email}</a>
        <Links items={{ ...profiles, CV: "?cv" }} />
        <a className="scroll" href="#home" aria-label="Back to top">↑</a>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <>
      <header>
        <a href={readingCV ? "/" : "#home"}>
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
