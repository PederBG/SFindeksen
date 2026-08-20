"use client";

import type { CSSProperties } from "react";
import { useMemo, useRef, useState } from "react";
import rawAnalysis from "./data/analysis.json";
import { generatedTitle } from "./lib/title-generator.js";

type SourceLink = { title: string; url: string; year?: number };
type CloudWord = { word: string; count: number; event_count: number; examples: SourceLink[] };
type AcronymQuestion = {
  acronym: string;
  answer: string;
  event_count: number;
  examples: SourceLink[];
  source_label: string;
  source_url: string;
};
type LuckEvent = SourceLink & {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  venue: string;
  mnemonic_featured: boolean;
};
type GeneratorData = {
  colon_fronts: string[];
  colon_tails: string[];
  dash_fronts: string[];
  dash_tails: string[];
  themes: string[];
  concepts: string[];
  acronyms: string[];
  natural_concepts: Array<{ label: string; definite: string }>;
  natural_topics: string[];
  outcomes: string[];
  conditions: string[];
  incidents: string[];
  real_titles: SourceLink[];
  explanation: string;
};
type BuzzwordMarketItem = {
  word: string;
  from_count: number;
  to_count: number;
  from_share: number;
  to_share: number;
  delta_pp: number;
};
type BuzzwordMarket = {
  from_year: number | null;
  to_year: number;
  unavailable_reason: string | null;
  modes: Record<"titles" | "descriptions" | "combined", {
    risers: BuzzwordMarketItem[];
    fallers: BuzzwordMarketItem[];
    new_entries: BuzzwordMarketItem[];
  }>;
};
type Veteran = {
  key: string;
  name: string;
  years: number[];
  event_count: number;
  newspaper_issues: number;
  examples: SourceLink[];
};
type MetalQuizQuestion = {
  name: string;
  kind: "threat" | "band";
  source_label: string;
  source_url: string;
  explanation: string;
};
type TinderEvent = {
  id: string;
  title: string;
  url: string;
  date: string;
  start_time: string;
  end_time: string;
  venue: string;
  speakers: string[];
  tags: string[];
};
type TinderSlot = {
  key: string;
  date: string;
  time: string;
  event_count: number;
  events: TinderEvent[];
};
type JobTerm = { label: string; count: number };
type Analysis = {
  metadata: { dataset_version: string; fetched_at: string; source_sha256: string; change_notice: string };
  total_events: number;
  total_source_records: number;
  total_speakers: number;
  total_rooms: number;
  schedule_density: {
    peak_concurrency: number;
    peak_slots: Array<{ day: string; time: string; active_sessions: number; active_rooms: number; examples: SourceLink[] }>;
    explanation: string;
  };
  heatmap: {
    days: string[];
    times: string[];
    cells: Array<{ day: string; time: string; count: number }>;
    max: number;
    binning: string;
  };
  luck: {
    events: LuckEvent[];
    mnemonic_source: string;
    mnemonic_probability: number;
  };
  question_titles: { count: number; percentage: number; examples: SourceLink[] };
  title_extremes: {
    longest: Array<SourceLink & { length: number }>;
    shortest: Array<SourceLink & { length: number }>;
    colon_count: number;
    dash_count: number;
  };
  missing_and_excluded: {
    unreadable_records: Array<{ id: string; title: string; reason: string }>;
    excluded_service_records: Array<{ id: string; title: string; starts_at: string; reason: string }>;
    missing_field_records: Array<SourceLink & { id: string; missing_fields: string[] }>;
    field_completeness: Record<string, number>;
    note: string;
  };
  methodology: { source: string; scope: string; privacy: string; caveats: string[] };
  multi_year: {
    metadata: {
      dataset_version: string;
      fetched_at: string;
      source_sha256: string;
      available_years: number[];
    };
    total_events: number;
    totals_by_year: Record<string, number>;
    word_cloud_by_year: Record<string, {
      total_events: number;
      titles: CloudWord[];
      descriptions: CloudWord[];
      combined: CloudWord[];
      stoplist_note: string;
    }>;
    buzzword_exchange_by_year: Record<string, BuzzwordMarket>;
    festival_veterans: {
      unique_speaker_count: number;
      veteran_count: number;
      four_year_count: number;
      three_or_more_year_count: number;
      leaderboards: Record<"years" | "talks" | "media", Veteran[]>;
      identity_method: string;
      media: null | {
        fetched_at: string;
        period: { start: string; end: string };
        source: string;
        source_url: string;
        source_sha256: string;
        candidate_count: number;
        matching_candidate_count: number;
        ranking_minimum_years: number;
        caveat: string;
      };
    };
    acronym_index_by_year: Record<string, {
      total_events: number;
      title_event_count: number;
      title_event_percentage: number;
      top_acronyms: Array<{ acronym: string; count: number; event_count: number }>;
      leaderboard: Array<SourceLink & { acronyms: string[] }>;
      explanation: string;
    }>;
    acronym_quiz: AcronymQuestion[];
    metal_quiz: { questions: MetalQuizQuestion[]; methodology: string };
    generator: GeneratorData;
    program_tinder: {
      year: number;
      minimum_slot_size: number;
      slots: TinderSlot[];
      explanation: string;
    };
    job_title_generator: {
      source_role_count: number;
      unique_role_count: number;
      seniorities: JobTerm[];
      domains: JobTerm[];
      roles: JobTerm[];
      flourishes: string[];
      explanation: string;
    };
    methodology: { source: string; scope: string; boundary: string };
  };
};

const analysis = rawAnalysis as Analysis;
const fetched = new Intl.DateTimeFormat("nb-NO", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Oslo",
}).format(new Date(analysis.metadata.fetched_at));

const acronymDistractors: Record<string, string[]> = {
  A: ["Access", "Adaptive", "Application", "Automated"],
  B: ["Backup", "Behavior", "Breach", "Business"],
  C: ["Chief", "Cloud", "Critical", "Cyber", "Context", "Cryptography", "Center"],
  D: ["Data", "Defensive", "Detection", "Digital", "Directive"],
  E: ["Emergency", "Endpoint", "Enterprise", "Extended"],
  F: ["Factor", "Flag", "Forensics", "Framework"],
  G: ["General", "Global", "Governance", "Guided"],
  I: ["Identity", "Incident", "Information", "Infrastructure", "Intelligence"],
  K: ["Key", "Knowledge", "Kernel", "Known"],
  L: ["Language", "Large", "Layer", "Legal", "Local"],
  M: ["Machine", "Management", "Maturity", "Model", "Monitoring"],
  N: ["National", "Network", "Next", "Nonrepudiation"],
  O: ["Officer", "Open", "Operations", "Organization", "Oversight"],
  P: ["Post", "Protection", "Protocol", "Public", "Policy"],
  Q: ["Quality", "Quantum", "Query", "Qualified"],
  R: ["Regulation", "Resilience", "Response", "Risk", "Recovery"],
  S: ["Security", "Service", "Strategic", "Systems", "Secure"],
  T: ["Team", "Technology", "Threat", "Time", "Trust"],
  W: ["Web", "Wireless", "Worldwide", "Workforce"],
  X: ["Cross", "Exchange", "Extended", "External"],
};

function dateLabel(date: string) {
  return new Intl.DateTimeFormat("nb-NO", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Europe/Oslo",
  }).format(new Date(`${date}T12:00:00+02:00`));
}

function SectionNumber({ children }: { children: string }) {
  return <span className="section-number">{children}</span>;
}

function Caveat({ children }: { children: React.ReactNode }) {
  return <p className="caveat"><span aria-hidden="true">i</span>{children}</p>;
}

function BuzzwordExchange({ year, mode }: {
  year: string;
  mode: "titles" | "descriptions" | "combined";
}) {
  const market = analysis.multi_year.buzzword_exchange_by_year[year];
  const lists = market?.modes?.[mode];
  if (!market || !lists) {
    return (
      <div className="buzz-market buzz-market-empty">
        <span>Buzzordbørsen</span>
        <p>{market?.unavailable_reason || "Ingen sammenlignbare år tilgjengelig."}</p>
      </div>
    );
  }
  const marketLists = [
    ["Opp", "risers", "↑"],
    ["Ned", "fallers", "↓"],
    ["Ny på børsen", "new_entries", "+"],
  ] as const;
  const formatPercent = (value: number) => new Intl.NumberFormat("nb-NO", {
    maximumFractionDigits: 1,
  }).format(value);
  return (
    <div className="buzz-market">
      <div className="buzz-market-heading">
        <div><span>Buzzordbørsen</span><h3>{market.from_year} → {market.to_year}</h3></div>
        <p>Relativ prosentendring i andelen programposter som bruker ordet. Hvert foredrag teller maks én gang per ord.</p>
      </div>
      <div className="buzz-market-grid">
        {marketLists.map(([label, key, arrow]) => (
          <article className={`buzz-list ${key}`} key={key}>
            <h4><span aria-hidden="true">{arrow}</span>{label}</h4>
            <ol>{lists[key].slice(0, 4).map((item) => {
              const relativeChange = item.from_share > 0
                ? ((item.to_share - item.from_share) / item.from_share) * 100
                : null;
              return <li key={item.word}><strong>{item.word}</strong><span>{relativeChange === null ? `${formatPercent(item.to_share)} %` : `${relativeChange > 0 ? "+" : ""}${formatPercent(relativeChange)} %`}</span><small>{formatPercent(item.from_share)} % → {formatPercent(item.to_share)} % av foredrag</small></li>;
            })}</ol>
          </article>
        ))}
      </div>
    </div>
  );
}

function WordCloud() {
  const [year, setYear] = useState("all");
  const [mode, setMode] = useState<"titles" | "descriptions" | "combined">("titles");
  const cloudSet = analysis.multi_year.word_cloud_by_year[year];
  const words = cloudSet[mode];
  const [selected, setSelected] = useState(words[0].word);
  const selectedWord = words.find((item) => item.word === selected) ?? words[0];
  const max = words[0]?.event_count || 1;

  function changeMode(next: typeof mode) {
    setMode(next);
    setSelected(cloudSet[next][0].word);
  }

  function changeYear(next: string) {
    setYear(next);
    setSelected(analysis.multi_year.word_cloud_by_year[next][mode][0].word);
  }

  return (
    <section className="section word-section" id="ordsky">
      <div className="section-heading wide-heading">
        <SectionNumber>01</SectionNumber>
        <div><p className="eyebrow">Programmet, redusert til frekvens</p><h2>Ordene som kom gjennom brannmuren</h2></div>
      </div>
      <div className="analysis-filters">
        <div><span>År</span><div className="year-switcher" aria-label="Velg programår"><button aria-pressed={year === "all"} className={year === "all" ? "active" : ""} onClick={() => changeYear("all")} type="button">Alle</button>{analysis.multi_year.metadata.available_years.map((item) => <button aria-pressed={year === String(item)} className={year === String(item) ? "active" : ""} key={item} onClick={() => changeYear(String(item))} type="button">{item}</button>)}</div></div>
        <div><span>Tekstgrunnlag</span><div className="mode-tabs" aria-label="Velg tekstgrunnlag">
          {([ ["titles", "Titler"], ["descriptions", "Beskrivelser"], ["combined", "Begge"] ] as const).map(([value, label]) => (
            <button aria-pressed={mode === value} className={mode === value ? "active" : ""} key={value} onClick={() => changeMode(value)} type="button">{label}</button>
          ))}
        </div></div>
      </div>
      <div className="cloud-layout">
        <div className="cloud" aria-label="Interaktiv ordsky">
          {words.slice(0, 58).map((item, index) => {
            const scale = 0.72 + (item.event_count / max) * 1.85;
            return (
              <button
                aria-pressed={selectedWord.word === item.word}
                className={selectedWord.word === item.word ? "selected" : ""}
                key={item.word}
                onClick={() => setSelected(item.word)}
                style={{ fontSize: `${scale}rem`, "--tilt": `${((index * 7) % 5) - 2}deg` } as CSSProperties}
                type="button"
              >{item.word}</button>
            );
          })}
        </div>
        <aside className="word-card" aria-live="polite">
          <p>Valgt signal</p><h3>{selectedWord.word}</h3>
          <div className="word-count"><strong>{selectedWord.event_count}</strong><span>programposter</span></div>
          <ul>{selectedWord.examples.map((example) => <li key={example.url}><a href={example.url} rel="noreferrer" target="_blank">{example.year && <small>{example.year}</small>}{example.title} <span aria-hidden="true">↗</span></a></li>)}</ul>
        </aside>
      </div>
      <BuzzwordExchange mode={mode} year={year} />
      <Caveat>{cloudSet.stoplist_note} Valgt grunnlag inneholder {cloudSet.total_events} programposter.</Caveat>
    </section>
  );
}

function FestivalVeterans() {
  const data = analysis.multi_year.festival_veterans;
  const [mode, setMode] = useState<"years" | "talks">("years");
  const people = data.leaderboards[mode];
  return (
    <section className="section veteran-section" id="veteraner">
      <div className="section-heading wide-heading"><SectionNumber>03</SectionNumber><div><p className="eyebrow">Gjengangere, på den hyggelige måten</p><h2>Festivalveteranene</h2></div></div>
      <div className="veteran-summary"><article><strong>{data.four_year_count}</strong><span>har vært med alle fire år</span></article><article><strong>{data.three_or_more_year_count}</strong><span>har minst tre programår</span></article><article><strong>{data.veteran_count}</strong><span>har minst to programår</span></article></div>
      <div className="veteran-controls" aria-label="Velg veteranrangering">
        <button aria-pressed={mode === "years"} onClick={() => setMode("years")} type="button">Flest år</button>
        <button aria-pressed={mode === "talks"} onClick={() => setMode("talks")} type="button">Flest foredrag</button>
      </div>
      <div className="veteran-table">
        {people.map((person, index) => (
          <article key={person.key}>
            <span className="veteran-rank">{String(index + 1).padStart(2, "0")}</span>
            <div className="veteran-person"><h3>{person.name}</h3><div>{person.years.map((year) => <span key={year}>{year}</span>)}</div>{person.examples[0] && <a href={person.examples[0].url} rel="noreferrer" target="_blank">Et programbidrag: {person.examples[0].title} ↗</a>}</div>
            <div className="veteran-score"><strong>{mode === "talks" ? person.event_count : person.years.length}</strong><span>{mode === "talks" ? "foredrag" : "programår"}</span></div>
          </article>
        ))}
      </div>
      <Caveat>{data.identity_method}</Caveat>
    </section>
  );
}

function AcronymIndex() {
  const [year, setYear] = useState("all");
  const acronymIndex = analysis.multi_year.acronym_index_by_year[year];
  return (
    <section className="section acronym-section" id="forkortelser">
      <div className="section-heading"><SectionNumber>04</SectionNumber><div><p className="eyebrow">Forkortelsesfare</p><h2>Bring Your Own Acronym</h2></div></div>
      <div className="analysis-filters compact-filters"><div><span>År</span><div className="year-switcher" aria-label="Velg programår for forkortelser"><button aria-pressed={year === "all"} className={year === "all" ? "active" : ""} onClick={() => setYear("all")} type="button">Alle</button>{analysis.multi_year.metadata.available_years.map((item) => <button aria-pressed={year === String(item)} className={year === String(item) ? "active" : ""} key={item} onClick={() => setYear(String(item))} type="button">{item}</button>)}</div></div></div>
      <div className="acronym-layout">
        <div className="acronym-hero"><span>titler med minst én forkortelse</span><strong>{acronymIndex.title_event_percentage}%</strong><p>{acronymIndex.title_event_count} av {acronymIndex.total_events} titler. Ja, IT teller. Nei, PowerPoint teller ikke.</p></div>
        <div className="acronym-cloud">{acronymIndex.top_acronyms.map((item, index) => <div className={index < 3 ? "top" : ""} key={item.acronym}><strong>{item.acronym}</strong><span>{item.event_count} poster</span></div>)}</div>
      </div>
      <div className="acronym-leaders"><p className="list-label">Mest bokstavsalat i tittelen</p>{acronymIndex.leaderboard.slice(0, 5).map((item, index) => <a href={item.url} key={item.url} rel="noreferrer" target="_blank"><span>{String(index + 1).padStart(2, "0")}</span><p>{item.year && <small>{item.year}</small>}{item.title}</p><strong>{item.acronyms.join(" · ")}</strong></a>)}</div>
      <Caveat>{acronymIndex.explanation} Valgt grunnlag inneholder {acronymIndex.total_events} programposter.</Caveat>
    </section>
  );
}

function AcronymQuiz() {
  const [quizSeed, setQuizSeed] = useState(2026);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [shareStatus, setShareStatus] = useState("");
  const questions = useMemo(() => shuffle(
    analysis.multi_year.acronym_quiz.filter((question) => {
      const letters = question.acronym.toUpperCase().replace(/[^A-Z]/g, "").split("");
      const words = question.answer.replaceAll("-", " ").split(/\s+/).filter(Boolean);
      return letters.length === words.length && words.every((word, wordIndex) => word[0]?.toUpperCase() === letters[wordIndex]);
    }),
    quizSeed,
  ).slice(0, 7), [quizSeed]);
  const item = questions[index];
  const finished = started && index >= questions.length;
  const answerWords = item?.answer.replaceAll("-", " ").split(/\s+/).filter(Boolean) ?? [];
  const letters = item?.acronym.toUpperCase().replace(/[^A-Z]/g, "").split("") ?? [];
  const currentLetter = letters[selectedWords.length];
  const wordPile = useMemo(() => {
    if (!item) return [];
    const neededLetters = new Set(item.acronym.toUpperCase().replace(/[^A-Z]/g, "").split(""));
    const correct = item.answer.replaceAll("-", " ").split(/\s+/).filter(Boolean);
    const candidates = [...correct, ...[...neededLetters].flatMap((letter) => acronymDistractors[letter] ?? [])];
    return shuffle([...new Set(candidates)], quizSeed + index * 131);
  }, [item, quizSeed, index]);

  function startQuiz() {
    setQuizSeed(Date.now() % 1000000);
    setStarted(true);
    setIndex(0);
    setAnswer(null);
    setSelectedWords([]);
    setScore(0);
    setShareStatus("");
  }

  function chooseWord(word: string) {
    if (!item || answer !== null || !currentLetter || word[0]?.toUpperCase() !== currentLetter) return;
    setSelectedWords((current) => [...current, word]);
  }

  function checkAnswer() {
    if (!item || answer !== null || selectedWords.length !== answerWords.length) return;
    const correct = selectedWords.join(" ").toLocaleLowerCase("en") === answerWords.join(" ").toLocaleLowerCase("en");
    setAnswer(correct);
    if (correct) setScore((current) => current + 1);
  }

  async function shareScore() {
    const text = `Jeg fikk ${score}/${questions.length} i acronym-quizen på SF-Indeksen. Hvor mye bokstavsalat tåler du?`;
    const url = `${window.location.origin}${window.location.pathname}#forkortelsesquiz`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "SF-Indeksen", text, url });
        setShareStatus("Score delt.");
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setShareStatus("Score og lenke kopiert.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareStatus(`Kopier denne: ${text} ${url}`);
    }
  }

  return (
    <section className="section acronym-quiz-section" id="forkortelsesquiz">
      <div className="section-heading inverse-heading"><SectionNumber>05</SectionNumber><div><p className="eyebrow">Forkortelsesquiz · 2023–2026</p><h2>Kan du kalle deg en sikkerhetsekspert?</h2></div></div>
      <div className="acronym-quiz-card">
        {!started ? (
          <div className="acronym-quiz-intro"><span>7 oppgaver · ekte programforkortelser</span><strong>Bokstavene får du gratis. Ordene må du finne selv.</strong><p>Velg ett ord om gangen i samme rekkefølge som bokstavene. Betydningene kontrolleres mot åpne fagkilder.</p><button onClick={startQuiz} type="button">Start quizen</button></div>
        ) : finished ? (
          <div className="acronym-quiz-result" aria-live="polite"><span>Din bokstavberedskap</span><strong>{score}/{questions.length}</strong><h3>{score === questions.length ? "Menneskelig RFC" : score >= 5 ? "Godkjent av acronym-politiet" : score >= 3 ? "Du overlever møtet" : "Be om en ordliste"}</h3><div className="share-row"><button onClick={shareScore} type="button">Del score ↗</button><button className="secondary" onClick={startQuiz} type="button">Prøv igjen</button></div>{shareStatus && <small aria-live="polite">{shareStatus}</small>}</div>
        ) : item ? (
          <div className="acronym-quiz-round"><div className="quiz-progress"><span>{index + 1}/{questions.length}</span><i><b style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></i><strong>{score} poeng</strong></div><p>Bygg forkortelsen i riktig rekkefølge</p><h3>{item.acronym}</h3><div className="acronym-slots" aria-label="Valgte ord">{letters.map((letter, letterIndex) => <div className={letterIndex === selectedWords.length && answer === null ? "active" : ""} key={`${letter}-${letterIndex}`}><b>{letter}</b><span>{selectedWords[letterIndex] ?? "velg ord"}</span></div>)}</div><p className="word-pile-prompt">{currentLetter && answer === null ? <>Finn et ord på <strong>{currentLetter}</strong></> : "Rekkefølgen er klar"}</p><div className="acronym-word-pile">{wordPile.map((word) => { const used = selectedWords.includes(word); const relevant = Boolean(currentLetter && word[0]?.toUpperCase() === currentLetter); return <button className={used ? "used" : relevant ? "relevant" : ""} disabled={answer !== null || used || !relevant} key={word} onClick={() => chooseWord(word)} type="button">{word}</button>; })}</div>{answer === null && <div className="acronym-build-actions"><button className="secondary" disabled={!selectedWords.length} onClick={() => setSelectedWords((current) => current.slice(0, -1))} type="button">Angre siste</button><button disabled={selectedWords.length !== answerWords.length} onClick={checkAnswer} type="button">Sjekk svaret</button></div>}{answer !== null && <div className="acronym-answer"><strong>{answer ? "Riktig." : "Ikke helt."}</strong><p>Fasit: {item.answer}. {item.acronym} brukes i {item.event_count} programposter. <a href={item.source_url} rel="noreferrer" target="_blank">Betydning: {item.source_label} ↗</a>{item.examples[0] && <> · <a href={item.examples[0].url} rel="noreferrer" target="_blank">Eksempel i programmet ↗</a></>}</p><button onClick={() => { setIndex((value) => value + 1); setAnswer(null); setSelectedWords([]); }} type="button">{index === questions.length - 1 ? "Se score" : "Neste"} →</button></div>}</div>
        ) : null}
      </div>
    </section>
  );
}

function MetalQuiz() {
  const [seed, setSeed] = useState(2026);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<"threat" | "band" | null>(null);
  const [score, setScore] = useState(0);
  const questions = useMemo(
    () => shuffle(analysis.multi_year.metal_quiz.questions, seed),
    [seed],
  );
  const item = questions[index];
  const finished = started && index >= questions.length;

  function startQuiz() {
    setSeed(Date.now() % 1000000);
    setStarted(true);
    setIndex(0);
    setAnswer(null);
    setScore(0);
  }

  function respond(value: "threat" | "band") {
    if (!item || answer) return;
    setAnswer(value);
    if (value === item.kind) setScore((current) => current + 1);
  }

  return (
    <section className="section metal-section" id="metalquiz">
      <div className="section-heading inverse-heading"><SectionNumber>06</SectionNumber><div><p className="eyebrow">Navnekollisjon i mørket</p><h2>Trusselaktør eller black metal-band?</h2></div></div>
      <div className="metal-quiz-card">
        {!started ? (
          <div className="metal-intro"><span>10 navn · to mistenkelig like navnerom</span><strong>Noen angriper infrastrukturen. Andre angriper taktarten.</strong><p>Kun navn som med rimelighet kunne tilhørt begge kategorier er med.</p><button onClick={startQuiz} type="button">Slipp mørket løs</button></div>
        ) : finished ? (
          <div className="metal-result" aria-live="polite"><span>Dommedagsscore</span><strong>{score}/{questions.length}</strong><h3>{score >= 9 ? "Threat intelligence med corpse paint" : score >= 6 ? "Mørk, men oppdatert" : "Du trenger både SOC og spilleliste"}</h3><button onClick={startQuiz} type="button">Ny runde</button></div>
        ) : item ? (
          <div className="metal-round"><div className="quiz-progress"><span>{index + 1}/{questions.length}</span><i><b style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></i><strong>{score} poeng</strong></div><p>Hva skjuler seg bak navnet?</p><h3>{item.name}</h3><div className="metal-actions"><button disabled={answer !== null} onClick={() => respond("threat")} type="button">Trusselaktør</button><button disabled={answer !== null} onClick={() => respond("band")} type="button">Black metal</button></div>{answer && <div className={`metal-feedback ${answer === item.kind ? "correct" : "wrong"}`}><strong>{answer === item.kind ? "Riktig." : "Feil mørke."}</strong><p>{item.explanation}</p><a href={item.source_url} rel="noreferrer" target="_blank">Kilde: {item.source_label} ↗</a><button onClick={() => { setIndex((value) => value + 1); setAnswer(null); }} type="button">{index === questions.length - 1 ? "Se resultat" : "Neste navn"} →</button></div>}</div>
        ) : null}
      </div>
      <Caveat>{analysis.multi_year.metal_quiz.methodology} ATT&CK-navn beskriver aktivitetsgrupper og er ikke nødvendigvis én entydig organisasjon.</Caveat>
    </section>
  );
}

function ScheduleDensity() {
  const peak = analysis.schedule_density.peak_slots[0];
  const initialCell = analysis.heatmap.cells.reduce((best, item) => item.count > best.count ? item : best);
  const [selected, setSelected] = useState(initialCell);
  return (
    <section className="section density-section" id="tid">
      <div className="section-heading wide-heading"><SectionNumber>10</SectionNumber><div><p className="eyebrow">Tid og programtrykk · 2026</p><h2>Peak security er et logistikkproblem</h2></div></div>
      <div className="peak-banner"><div><span>Maks samtidighet</span><strong>{analysis.schedule_density.peak_concurrency}</strong><small>aktive foredrag</small></div><p>{dateLabel(peak.day)} kl. {peak.time}: {peak.active_rooms} rom i bruk. Du trenger enten en klone eller svært bestemte interesser.</p></div>
      <div className="heatmap-wrap">
        <div className="heat-readout" aria-live="polite"><strong>{dateLabel(selected.day)}</strong><span>kl. {selected.time}</span><b>{selected.count} starter</b></div>
        <div className="heatmap-scroll"><div className="heatmap">
          <div className="heat-row heat-label-row"><span />{analysis.heatmap.times.map((time, index) => <small key={time}>{index % 2 === 0 ? time : ""}</small>)}</div>
          {analysis.heatmap.days.map((day) => <div className="heat-row" key={day}><strong>{dateLabel(day).split(" ")[0]}</strong>{analysis.heatmap.times.map((time) => { const cell = analysis.heatmap.cells.find((item) => item.day === day && item.time === time)!; return <button aria-label={`${dateLabel(day)} klokken ${time}: ${cell.count} starter`} aria-pressed={selected.day === day && selected.time === time} key={time} onClick={() => setSelected(cell)} style={{ "--heat": cell.count / Math.max(1, analysis.heatmap.max) } as CSSProperties} type="button">{cell.count || ""}</button>; })}</div>)}
        </div></div>
      </div>
      <Caveat>{analysis.heatmap.binning} {analysis.schedule_density.explanation}</Caveat>
    </section>
  );
}

type QuizItem = { title: string; generated: boolean; url?: string };
function shuffle<T>(items: T[], seed: number) {
  const result = [...items];
  let state = seed >>> 0;
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state ^ (state >>> 15), 1 | state) + 0x6d2b79f5) >>> 0;
    const swap = state % (index + 1);
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function GeneratorQuiz() {
  const [seed, setSeed] = useState(2026);
  const [quiz, setQuiz] = useState<QuizItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const title = generatedTitle(seed, analysis.multi_year.generator);

  function startQuiz() {
    const quizSeed = Date.now() % 100000;
    const real = [1, 17, 39].map((offset) => { const item = analysis.multi_year.generator.real_titles[(quizSeed + offset) % analysis.multi_year.generator.real_titles.length]; return { ...item, generated: false }; });
    const fake = [11, 29, 47].map((offset) => ({ title: generatedTitle(quizSeed + offset, analysis.multi_year.generator), generated: true }));
    setQuiz(shuffle([...real, ...fake], quizSeed)); setIndex(0); setAnswer(null); setScore(0);
  }
  const item = quiz?.[index];
  const finished = Boolean(quiz && index >= quiz.length);
  function respond(value: boolean) { if (!item || answer !== null) return; setAnswer(value); if (value === item.generated) setScore((current) => current + 1); }

  return (
    <section className="section play-section" id="generator">
      <div className="section-heading inverse-heading"><SectionNumber>07</SectionNumber><div><p className="eyebrow">Språkmodellen er egentlig bare saks</p><h2>Den tilfeldige SF-tittelgeneratoren</h2></div></div>
      <div className="play-grid">
        <div className="generator-machine"><div className="machine-labels"><span>SF-TITTEL-O-MAT</span><small>SEED {seed}</small></div><blockquote>{title}</blockquote><div className="satire-stamp">GENERERT SATIRE</div><button onClick={() => setSeed((value) => value + 137)} type="button">Generer ny tittel <span aria-hidden="true">↻</span></button><p className="generator-method">{analysis.multi_year.generator.explanation}</p></div>
        <div className="quiz-card">
          {!quiz ? <div className="quiz-intro"><span>Falsk positiv?</span><h3>Ekte eller generert</h3><p>Seks titler. Halvparten finnes faktisk i programmet.</p><button onClick={startQuiz} type="button">Start quizen</button></div>
          : finished ? <div className="quiz-result" aria-live="polite"><span>Resultat</span><strong>{score}/6</strong><h3>{score >= 5 ? "Menneskelig WAF" : score >= 3 ? "Passe skeptisk" : "Tillitsfull av natur"}</h3><button onClick={startQuiz} type="button">Ta den igjen</button></div>
          : item ? <div className="quiz-round"><div className="quiz-progress"><span>{index + 1}/6</span><i><b style={{ width: `${((index + 1) / 6) * 100}%` }} /></i><strong>{score} poeng</strong></div><blockquote>{item.title}</blockquote><div className="quiz-actions"><button disabled={answer !== null} onClick={() => respond(false)} type="button">Ekte</button><button disabled={answer !== null} onClick={() => respond(true)} type="button">Generert</button></div>{answer !== null && <div className={answer === item.generated ? "quiz-feedback correct" : "quiz-feedback wrong"}><strong>{answer === item.generated ? "Riktig." : "Lurt trill rundt."}</strong><span> Dette er {item.generated ? "generert satire" : "en ekte programtittel"}.</span>{item.url && <a href={item.url} rel="noreferrer" target="_blank">Se kilden ↗</a>}<button onClick={() => { setIndex((value) => value + 1); setAnswer(null); }} type="button">{index === 5 ? "Se resultat" : "Neste"} →</button></div>}</div> : null}
        </div>
      </div>
    </section>
  );
}

type TournamentState = {
  round: number;
  queue: TinderEvent[];
  winners: TinderEvent[];
  champion: TinderEvent | null;
};

function prepareTinderRound(events: TinderEvent[], round: number): TournamentState {
  const queue = shuffle(events, Date.now() % 1000000 + round * 137);
  const winners = queue.length % 2 === 1 ? [queue.pop()!] : [];
  return { round, queue, winners, champion: queue.length === 0 ? winners[0] || null : null };
}

function ProgramTinder() {
  const data = analysis.multi_year.program_tinder;
  const [slot, setSlot] = useState<TinderSlot | null>(null);
  const [tournament, setTournament] = useState<TournamentState | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);

  function startTournament(selectedSlot: TinderSlot) {
    const candidates = shuffle(selectedSlot.events, randomNumber(1000000)).slice(0, 10);
    setSlot(selectedSlot);
    setPickedId(null);
    setTournament(prepareTinderRound(candidates, 1));
  }

  function advanceTournament(chosen: TinderEvent) {
    setTournament((current) => {
      if (!current || current.champion) return current;
      const remaining = current.queue.slice(2);
      const winners = [...current.winners, chosen];
      if (remaining.length >= 2) return { ...current, queue: remaining, winners };
      if (remaining.length === 1) winners.push(remaining[0]);
      if (winners.length === 1) return { ...current, queue: [], winners, champion: winners[0] };
      return prepareTinderRound(winners, current.round + 1);
    });
  }

  function chooseEvent(chosen: TinderEvent) {
    if (pickedId) return;
    setPickedId(chosen.id);
    window.setTimeout(() => {
      advanceTournament(chosen);
      setPickedId(null);
    }, 320);
  }

  const pair = tournament?.queue.slice(0, 2) || [];
  return (
    <section className="section tinder-section" id="program-tinder">
      <div className="tinder-hearts" aria-hidden="true">{Array.from({ length: 9 }, (_, index) => <span key={index}>♥</span>)}</div>
      <div className="section-heading inverse-heading"><SectionNumber>08</SectionNumber><div><p className="eyebrow">Kjærlighet ved første programkollisjon · 2026</p><h2>Program-Tinder</h2></div></div>
      {!tournament ? (
        <div className="tinder-start">
          <div><span>Først: velg når du er ledig</span><h3>De travleste starttidene</h3><p>Så kjører vi utslagsturnering mellom foredragene til bare den rette står igjen.</p></div>
          <div className="tinder-slots">{data.slots.map((item) => <button key={item.key} onClick={() => startTournament(item)} type="button"><strong>{dateLabel(item.date)}</strong><span>kl. {item.time}</span><small>{item.event_count} foredrag</small><i aria-hidden="true">♥</i></button>)}</div>
        </div>
      ) : tournament.champion ? (
        <div className="tinder-match" aria-live="polite"><span aria-hidden="true">♥</span><p>It&apos;s a match!</p><h3>{tournament.champion.title}</h3><div>{tournament.champion.speakers.join(" · ") || "Foredragsholder ikke oppgitt"}</div><small>{dateLabel(tournament.champion.date)} kl. {tournament.champion.start_time}–{tournament.champion.end_time} · {tournament.champion.venue}</small><a href={tournament.champion.url} rel="noreferrer" target="_blank">Åpne foredraget ↗</a><button onClick={() => { setTournament(null); setSlot(null); setPickedId(null); }} type="button">Finn en ny match</button></div>
      ) : (
        <div className="tinder-tournament">
          <div className="tinder-status"><button onClick={() => { setTournament(null); setSlot(null); setPickedId(null); }} type="button">← Bytt tidspunkt</button><span>{slot && `${dateLabel(slot.date)} kl. ${slot.time}`}</span><strong>Runde {tournament.round}</strong></div>
          <p className="tinder-prompt">Hvem får hjertet ditt?</p>
          <div className="tinder-duel">
            {pair.map((event, index) => <button className={`tinder-card${pickedId === event.id ? " picked" : pickedId ? " passed" : ""}`} disabled={pickedId !== null} key={event.id} onClick={() => chooseEvent(event)} type="button"><span>{index === 0 ? "A" : "B"}</span><h3>{event.title}</h3><p>{event.speakers.join(" · ") || "Foredragsholder ikke oppgitt"}</p><small>{event.venue}</small><div>{event.tags.slice(0, 3).map((tag) => <i key={tag}>{tag}</i>)}</div><b>{pickedId === event.id ? "Valgt!" : "Velg meg"} <span aria-hidden="true">♥</span></b></button>)}
          </div>
        </div>
      )}
      <Caveat>Maks ti tilfeldig utvalgte foredrag deltar per runde. {data.explanation}</Caveat>
    </section>
  );
}

const norwegianJobDomains: Record<string, string> = {
  "Cyber Security": "cybersikkerhet",
  "Information Security": "informasjonssikkerhet",
  "Threat Intelligence": "trusseletterretning",
  "Security Architecture": "sikkerhetsarkitektur",
  "Incident Response": "hendelseshåndtering",
  "Digital Forensics": "digital etterforskning",
  "Identity & Access": "identitet og tilgang",
  "Cloud Security": "skysikkerhet",
  "OT Security": "OT-sikkerhet",
  "Risk & Governance": "risiko og styring",
  "Security Culture": "sikkerhetskultur",
  "Application Security": "applikasjonssikkerhet",
};

function generatedJobTitle(seed: number, mode: "plain" | "consultant" | "linkedin") {
  const data = analysis.multi_year.job_title_generator;
  const seniority = data.seniorities[seed % data.seniorities.length]?.label || "Senior";
  const domain = data.domains[(seed * 7 + 3) % data.domains.length]?.label || "Cyber Security";
  const role = data.roles[(seed * 11 + 5) % data.roles.length]?.label || "Advisor";
  const flourish = data.flourishes[(seed * 13 + 1) % data.flourishes.length];
  if (mode === "plain") {
    const norwegian = norwegianJobDomains[domain] || domain.toLocaleLowerCase("nb-NO");
    const templates = [
      `Seniorrådgiver for ${norwegian}`,
      `Fagleder for ${norwegian}`,
      `Sikkerhetsarkitekt med ansvar for ${norwegian}`,
      `Spesialist innen ${norwegian}`,
    ];
    return templates[seed % templates.length];
  }
  if (mode === "consultant") {
    if (seniority === "Head of") return `Head of ${domain}`;
    if (seniority === "Chief") return `Chief ${domain} Officer`;
    if (seniority === "Director") return `Director of ${domain}`;
    return `${seniority} ${domain} ${role}`;
  }
  const templates = [
    `Global Head of ${domain}, ${flourish} & Strategic Alignment`,
    `Chief ${domain} Evangelist and ${flourish} Lead`,
    `Principal ${domain} Transformation Architect, EMEA`,
    `Executive Director of ${domain} & ${flourish}`,
  ];
  return templates[seed % templates.length];
}

function JobTitleGenerator() {
  const data = analysis.multi_year.job_title_generator;
  const [seed, setSeed] = useState(2026);
  const [mode, setMode] = useState<"plain" | "consultant" | "linkedin">("plain");
  const [shareStatus, setShareStatus] = useState("");
  const title = generatedJobTitle(seed, mode);

  async function shareTitle() {
    const text = `Min nye sikkerhetsjobbtittel er «${title}». Generert av SF-Indeksen.`;
    const url = `${window.location.origin}${window.location.pathname}#jobbtittel`;
    try {
      if (navigator.share) await navigator.share({ title: "SF-Indeksen", text, url });
      else await navigator.clipboard.writeText(`${text} ${url}`);
      setShareStatus(navigator.share ? "Tittel delt." : "Tittel og lenke kopiert.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareStatus(`Kopier denne: ${text}`);
    }
  }

  return (
    <section className="section job-section" id="jobbtittel">
      <div className="section-heading wide-heading"><SectionNumber>02</SectionNumber><div><p className="eyebrow">Karrierestige med angrepsflate</p><h2>Jobbtittelgeneratoren</h2></div></div>
      <div className="job-generator">
        <div className="job-controls"><span>Velg alvorlighetsgrad</span><div>{([ ["plain", "Nøktern"], ["consultant", "Konsulent"], ["linkedin", "Full LinkedIn"] ] as const).map(([value, label]) => <button aria-pressed={mode === value} key={value} onClick={() => { setMode(value); setShareStatus(""); }} type="button">{label}</button>)}</div></div>
        <div className="job-output" aria-live="polite"><span>Din nye tittel</span><h3>{title}</h3><div><button onClick={() => { setSeed((value) => value + 97); setShareStatus(""); }} type="button">Gi meg en forfremmelse ↻</button><button className="secondary" onClick={shareTitle} type="button">Del tittelen ↗</button></div>{shareStatus && <small>{shareStatus}</small>}</div>
        <aside><strong>{data.source_role_count}</strong><span>rollelinjer analysert</span><p>{data.explanation}</p></aside>
      </div>
    </section>
  );
}

function TitleCabinet() {
  const [longest, setLongest] = useState(0);
  const item = analysis.title_extremes.longest[longest];
  return (
    <section className="section title-section" id="titler">
      <div className="section-heading"><SectionNumber>09</SectionNumber><div><p className="eyebrow">Tittelkabinettet · 2026</p><h2>Noen titler trenger egen taletid</h2></div></div>
      <div className="title-layout">
        <article className="longest-card"><span>Lengst akkurat nå</span><blockquote>«{item.title}»</blockquote><footer><strong>{item.length} tegn</strong><a href={item.url} rel="noreferrer" target="_blank">Kilde ↗</a></footer><div className="pager" aria-label="De fem lengste titlene">{analysis.title_extremes.longest.slice(0, 5).map((entry, index) => <button aria-label={`Vis den ${index + 1}. lengste tittelen`} aria-pressed={longest === index} key={entry.url} onClick={() => setLongest(index)} type="button">{index + 1}</button>)}</div></article>
        <div className="punctuation-stats"><article><span>Spørsmålstegn</span><strong>{analysis.question_titles.count}</strong><p>{analysis.question_titles.percentage}% av titlene spør. Resten later som de vet.</p></article><article><span>Kolon</span><strong>{analysis.title_extremes.colon_count}</strong><p>Tittelens innebygde «vent, det kommer mer».</p></article><article><span>Bindestrek/tankestrek</span><strong>{analysis.title_extremes.dash_count}</strong><p>Broen mellom problem og lovet løsning.</p></article></div>
      </div>
    </section>
  );
}

function Methodology() {
  const missing = analysis.missing_and_excluded.missing_field_records;
  const excluded = analysis.missing_and_excluded.excluded_service_records;
  const fieldLabels: Record<string, string> = {
    description: "beskrivelse",
    language: "språk",
    level: "nivå",
    participants: "foredragsholdere",
    themes: "tema",
    venue: "lokasjon",
  };
  return (
    <section className="section method-section" id="metode">
      <div className="section-heading wide-heading"><SectionNumber>11</SectionNumber><div><p className="eyebrow">Metode og fotnoter</p><h2>Ingen magi. Bare rådata, regler og litt dårlig dømmekraft.</h2></div></div>
      <div className="method-grid"><article><span>01 / Kilde</span><p>{analysis.methodology.source}</p></article><article><span>02 / Omfang</span><p>{analysis.methodology.scope}</p></article><article><span>03 / Fulltekst</span><p>{analysis.methodology.privacy}</p></article><article><span>04 / Endringer</span><p>{analysis.metadata.change_notice}</p></article></div>
      <details><summary>Manglende kildefelt i 2026 ({missing.length} poster)</summary><p className="method-null-note">Alle postene er med i analysen. Et felt som ikke er oppgitt i kilden beholdes som null, ikke som et gjettet svar. Den flerårige datarapporten dokumenterer feltdekningen for alle fire år.</p><ul className="record-list">{missing.map((record) => <li key={record.id}><a href={record.url} rel="noreferrer" target="_blank">{record.title}</a><span>{record.missing_fields.map((field) => `${fieldLabels[field] || field} = null`).join(", ")}</span></li>)}</ul></details>
      <details><summary>Ekskluderte serviceposter i 2026 ({excluded.length})</summary><ul className="record-list compact-list">{excluded.map((record) => <li key={record.id}><span>{record.title}</span><small>{record.starts_at?.replace("T", " ").slice(0, 16)}</small></li>)}</ul></details>
      <details><summary>Forbehold og reproduksjon</summary><ul className="caveat-list">{analysis.methodology.caveats.map((item) => <li key={item}>{item}</li>)}<li>Datasettversjon {analysis.metadata.dataset_version}. SHA-256 {analysis.metadata.source_sha256}.</li></ul></details>
    </section>
  );
}

function FeedbackFooter() {
  const feedbackArea = useRef<HTMLDivElement>(null);
  const [dodge, setDodge] = useState({ x: 0, y: 0, attempts: 0 });

  const dodgeCriticism = () => {
    const width = feedbackArea.current?.getBoundingClientRect().width ?? 360;
    const maxShift = Math.max(55, width - 155);
    setDodge((current) => {
      const nextAttempt = current.attempts + 1;
      const shift = 35 + ((nextAttempt * 83) % Math.max(36, maxShift - 34));
      const y = 8 + ((nextAttempt * 29) % 52);
      return { x: -Math.min(shift, maxShift), y, attempts: nextAttempt };
    });
  };

  return (
    <div className="credit-feedback">
      <h3>Ris og ros?</h3>
      <div className="feedback-buttons" ref={feedbackArea}>
        <a className="feedback-praise" href="https://www.linkedin.com/messaging/compose/?recipient=pederbg" rel="noreferrer" target="_blank">Send ros :)</a>
        <button aria-label="Send ris, hvis du klarer" className={dodge.attempts ? "feedback-criticism dodging" : "feedback-criticism"} onClick={(event) => { event.preventDefault(); dodgeCriticism(); }} onFocus={dodgeCriticism} onPointerDown={(event) => { event.preventDefault(); dodgeCriticism(); }} onPointerEnter={(event) => { if (event.pointerType === "mouse") dodgeCriticism(); }} style={{ transform: `translate(${dodge.x}px, ${dodge.y}px)` }} type="button">Send ris :(</button>
      </div>
      <p>Ses i Lillehammer!</p>
      <div className="credit-links"><a href="https://www.linkedin.com/in/pederbg" rel="noreferrer" target="_blank">LinkedIn ↗</a><span aria-hidden="true">|</span><a href="https://github.com/PederBG/Arendalsindeksen" rel="noreferrer" target="_blank">GitHub ↗</a></div>
    </div>
  );
}

function randomNumber(max: number) {
  if (max <= 1) return 0;
  try {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return values[0] % max;
  } catch {
    return Math.floor(Math.random() * max);
  }
}

function randomUnit() {
  try {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return values[0] / 4294967296;
  } catch {
    return Math.random();
  }
}

function LuckButton() {
  const [result, setResult] = useState<LuckEvent | null>(null);
  const recent = useRef<string[]>([]);

  function draw() {
    const featuredDraw = randomUnit() < analysis.luck.mnemonic_probability;
    const bucket = analysis.luck.events.filter((event) => event.mnemonic_featured === featuredDraw);
    const fresh = bucket.filter((event) => !recent.current.includes(event.id));
    const pool = fresh.length ? fresh : bucket;
    const choice = pool[randomNumber(pool.length)];
    if (!choice) return;
    recent.current = [choice.id, ...recent.current.filter((id) => id !== choice.id)].slice(0, 12);
    setResult(choice);
  }

  return (
    <div className="luck-widget">
      <button className="luck-button" onClick={draw} type="button"><span aria-hidden="true">✦</span><span><b>Jeg prøver lykken</b><small>Hvilket foredrag skal jeg på?</small></span><i aria-hidden="true">→</i></button>
      {result && <article className="luck-result" aria-live="polite"><div><span>Skjebnen har talt</span><h3>{result.title}</h3><p>{dateLabel(result.date)}, {result.start_time}–{result.end_time} · {result.venue}</p></div><a href={result.url} rel="noreferrer" target="_blank">Åpne foredraget ↗</a></article>}
    </div>
  );
}

export default function Home() {
  const marquee = useMemo(() => [
    `${analysis.multi_year.total_events} programposter · 2023–2026`,
    `${analysis.multi_year.festival_veterans.unique_speaker_count} unike foredragsholdernavn`,
    `${analysis.multi_year.festival_veterans.veteran_count} festivalveteraner`,
    `${analysis.schedule_density.peak_concurrency} samtidige på topp i 2026`,
    `${analysis.multi_year.acronym_index_by_year["2026"].title_event_percentage}% forkortelsesfare i 2026`,
  ], []);
  return (
    <main>
      <header className="site-header"><a className="brand" href="#topp" aria-label="SF-Indeksen, til toppen"><span>SF</span>INDEKSEN<sup>26</sup></a><nav aria-label="Hovedmeny"><a href="#ordsky">Ord</a><a href="#jobbtittel">Jobbtittel</a><a href="#veteraner">Veteraner</a><a href="#forkortelser">Forkortelser</a><a href="#program-tinder">Tinder</a><a href="#metode">Metode</a></nav><a className="snapshot-label" href="#metode"><i aria-hidden="true" />Datasnapshot</a></header>
      <div className="unofficial"><span>Uavhengig prosjekt</span>Ikke en offisiell side fra eller assosiert med Sikkerhetsfestivalen</div>
      <section className="hero" id="topp">
        <div className="hero-copy">
          <a className="related-index" href="https://arendalsindeksen.no/" rel="noreferrer" target="_blank"><span className="related-logo" aria-hidden="true" /><span><small>Se også</small>Arendalsindeksen</span><i aria-hidden="true">↗</i></a>
          <p className="eyebrow hero-kicker">Sikkerhetsfestivalen 2026 · Lillehammer</p>
          <h1 className="hero-wordmark"><span>SF</span><em>indeksen</em></h1>
          <p className="hero-tagline">Vi tar pulsen på Sikkerhetsfestivalen.</p>
          <LuckButton />
          <div className="hero-actions"><a href="#ordsky">Se ordskyen <i aria-hidden="true">↓</i></a><a href="#tilbakemelding">Gi ris/ros <i aria-hidden="true">↓</i></a><a className="official-program" href="https://www.sikkerhetsfestivalen.no/program" rel="noreferrer" target="_blank">Offisielt program ↗</a></div>
        </div>
        <div className="hero-meta"><span>Hentet {fetched}</span><span>{analysis.multi_year.total_events} programposter · 2023–2026</span><span>Programmet kan endres</span></div>
        <div className="hero-orbit" aria-hidden="true" />
      </section>
      <div className="marquee" aria-label="Nøkkeltall"><div>{[...marquee, ...marquee].map((item, index) => <span key={`${item}-${index}`}>{item}<i>✳</i></span>)}</div></div>
      <WordCloud /><JobTitleGenerator /><FestivalVeterans /><AcronymIndex /><AcronymQuiz /><MetalQuiz /><GeneratorQuiz /><ProgramTinder /><TitleCabinet /><ScheduleDensity /><Methodology />
      <footer className="credit-section" id="tilbakemelding" aria-labelledby="credit-heading"><div className="credit-copy"><small>Idé, regi og et lettere usunt forhold til statistikk.</small><p id="credit-heading">Et uavhengig vibekodet dataeksperiment basert på det offisielle programmet samt diverse andre åpne kilder.</p></div><div className="credit-bottom"><FeedbackFooter /><a className="credit-top" href="#topp">Til toppen ↑</a></div></footer><span id="bunn" aria-hidden="true" />
    </main>
  );
}
