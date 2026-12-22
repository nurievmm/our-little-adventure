import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import roster from './roster.json';
import { isIllustratedMilestone, journeyMilestones, validTime } from './timeline.js';
import { eventPainting, formations, heroPainting, painting } from './illustrations.js';
import { encounterCaptions, milestoneCaption, rightCaptionScenes } from './story-captions.js';
import { useReadingPosition } from './useReadingPosition.js';
import { useRecapTransitions } from './useRecapTransitions.js';
import { useSceneMotion } from './useSceneMotion.js';
import './style.css';

const base = import.meta.env.BASE_URL;
const sceneRatio = 3 / 2;
const locale = { day: 'numeric', month: 'short', timeZone: 'Asia/Jerusalem' };
const day = new Intl.DateTimeFormat('en-GB', locale);
const clock = new Intl.DateTimeFormat('en-GB', {
  ...locale, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const precise = new Intl.DateTimeFormat('en-GB', {
  ...locale, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const firstVisibleDate = Date.parse('2026-11-15T18:00:00+02:00');
const isVisibleDate = (value) => validTime(value) && Date.parse(value) >= firstVisibleDate;

function EventTime({ event }) {
  if (event.hideDate) return null;
  if (validTime(event.at)) {
    if (!isVisibleDate(event.at)) return null;
    const format = event.kind === 'boss' ? precise : clock;
    return <div className="event-time">{event.approximate && 'Around '}<time dateTime={event.at}>{format.format(new Date(event.at))}</time></div>;
  }
  if (!isVisibleDate(event.by)) return null;
  const end = day.format(new Date(event.by));
  const start = isVisibleDate(event.after) ? day.format(new Date(event.after)) : '';
  return <div className="event-time">
    {start && start !== end
      ? <><time dateTime={event.after}>{start}</time>–</>
      : start ? 'Around ' : 'By '}
    <time dateTime={event.by}>{end}</time>
  </div>;
}

const panelRatio = ({ width, height, columns, rows }) => (width / columns) / (height / rows);

function StoryArt({ art, alt = '', eager = false, framed = false }) {
  if (!art) return null;
  const { key, file, width, height, panel, columns, rows, revision } = art;
  const src = base + (file ?? 'art/paint-' + key + '.webp');
  const ratio = panelRatio(art);
  // Ignore small rounding differences in the source dimensions.
  const needsBleed = framed && Math.abs(ratio / sceneRatio - 1) >= .01;
  const narrow = ratio < sceneRatio;
  const image = {
    src: revision ? src + '?v=' + revision : src,
    width, height, loading: eager ? 'eager' : 'lazy', decoding: eager ? 'auto' : 'async',
  };
  return <div className="story-art" style={{
    '--art-ratio': ratio, '--art-columns': columns, '--art-rows': rows,
    '--art-x': panel % columns, '--art-y': Math.floor(panel / columns),
    '--art-feather-direction': narrow ? 'to right' : 'to bottom',
  }}>
    {needsBleed && <div className="story-art-bleed" data-axis={narrow ? 'inline' : 'block'} aria-hidden="true">
      <div className="story-art-panel"><img {...image} alt="" /></div>
      <div className="story-art-panel"><img {...image} alt="" /></div>
    </div>}
    <div className="story-art-panel">
      <img {...image} alt={alt} fetchPriority={eager ? 'high' : undefined} />
    </div>
  </div>;
}

function Formation({ art, race, members, first }) {
  const key = 'formation/' + art;
  const portrait = painting(art);
  return <figure data-reading-stop={key} className={'formation formation-' + art} aria-label={race}>
    <div className="scene-backdrop" aria-hidden="true"><StoryArt art={portrait} /></div>
    <StoryArt art={portrait} eager={first} framed />
    <figcaption className="formation-caption">
      <ul className="formation-members" style={{ '--party-size': members.length }}>
        {members.map((name) => <li className="arrival" key={name}><h3>{name}</h3></li>)}
      </ul>
    </figcaption>
  </figure>;
}

function Creation() {
  return <section className="chapter chapter-creation" aria-labelledby="creation-title">
    <h2 id="creation-title" className="visually-hidden">Company roster</h2>
    {formations.map((formation, index) => <Formation key={formation.art} {...formation}
      first={index === 0} />)}
  </section>;
}

function Party({ members, positions }) {
  const anchored = members.every((name) => positions?.[name]);
  const cast = anchored ? [...members].sort((a, b) => positions[a][0] - positions[b][0]) : members;
  return <ul className={anchored ? 'story-party story-party-anchored' : 'story-party'} aria-label="Party members">
    {cast.map((name, index) => {
      const style = anchored
        ? { '--name-x': positions[name][0] + '%', '--name-y': positions[name][1] + '%', '--name-order': index }
        : undefined;
      return <li key={name} style={style}>{name}</li>;
    })}
  </ul>;
}

function MilestoneScreenshot({ screenshot, title }) {
  const dialog = useRef(null);
  const startedOnBackdrop = useRef(false);
  const [viewed, setViewed] = useState(false);
  const { file, alt, width, height } = screenshot;
  const source = base + file;

  function openScreenshot() {
    setViewed(true);
    dialog.current.showModal();
  }

  function isBackdrop(event) {
    if (event.target !== event.currentTarget) return false;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
  }

  function closeOnBackdrop(event) {
    if (startedOnBackdrop.current && isBackdrop(event)) event.currentTarget.close();
    startedOnBackdrop.current = false;
  }

  return <>
    <button className="screenshot-trigger" type="button" aria-haspopup="dialog" onClick={openScreenshot}>
      View screenshot
    </button>
    <dialog className="screenshot-dialog" ref={dialog} aria-label={'Screenshot after ' + title}
      onPointerDown={(event) => { startedOnBackdrop.current = isBackdrop(event); }}
      onClick={closeOnBackdrop}>
      <div className="screenshot-toolbar">
        <form method="dialog"><button type="submit">Close</button></form>
      </div>
      {viewed && <img src={source} alt={alt} width={width} height={height} />}
    </dialog>
  </>;
}

function Scene({ event, roster }) {
  const painting = eventPainting(event, roster);
  const art = painting ?? (event.hero && heroPainting(event.hero.name, event.hero.level));
  const subject = event.hero?.name ?? event.title;
  const encounter = encounterCaptions[painting?.key];
  const title = milestoneCaption(event, encounter);
  const captionSide = encounter?.captionSide ?? (rightCaptionScenes.has(event.key) ? 'right' : undefined);
  return <article className="milestone">
    <div className="scene-backdrop" aria-hidden="true">
      <StoryArt art={art} />
    </div>
    <div className="milestone-frame">
      <StoryArt art={art} alt={art?.alt ?? 'Illustration of ' + subject} framed />
      <EventTime event={event} />
      <div className="milestone-copy" data-caption-side={captionSide}>
        <header className="milestone-heading">
          {event.dungeon && <p className="eyebrow">{event.dungeon}</p>}
          <h3>{title}</h3>
          {event.screenshot && <div className="milestone-details">
            <MilestoneScreenshot screenshot={event.screenshot} title={event.title} />
          </div>}
        </header>
        {event.members?.length > 0 && <Party members={event.members} positions={encounter?.names} />}
      </div>
    </div>
  </article>;
}

function TextMilestone({ event }) {
  const participants = event.hero?.name ?? event.members?.join(', ');
  const isMasterRogue = event.kind === 'legacy' && event.id === 62005 && event.level === 60 &&
    event.members?.length === 1 && event.members[0] === 'Chipson Bomfrey';
  return <article className="text-milestone">
    <EventTime event={event} />
    {event.dungeon && <p>{event.dungeon}</p>}
    <h3>{isMasterRogue ? 'Chipson Bomfrey reaches level 60' : event.title}</h3>
    {!isMasterRogue && participants && <p>{participants}</p>}
    {event.screenshot && <MilestoneScreenshot screenshot={event.screenshot} title={event.title} />}
  </article>;
}

function Timeline({ heroes, snapshot }) {
  const byName = new Map(heroes.map((hero) => [hero.name, hero]));
  const milestones = journeyMilestones(heroes, snapshot);
  const illustrated = [];
  const textOnly = [];
  for (const event of milestones) {
    (isIllustratedMilestone(event) ? illustrated : textOnly).push(event);
  }
  return <section className="timeline" aria-labelledby="timeline-title">
    <h2 id="timeline-title" className="visually-hidden">Adventure timeline</h2>
    <ol className="timeline-list">
      {illustrated.map((event) => <li key={event.key} data-reading-stop={event.key}
        className={'timeline-entry entry-' + event.kind}>
        <Scene event={event} roster={byName} />
      </li>)}
      {textOnly.map((event) => <li key={event.key} data-reading-stop={event.key} className="text-milestone-entry">
        <TextMilestone event={event} />
      </li>)}
    </ol>
  </section>;
}

function JumpArrow({ down = false }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 4h10M12 20V8m-4 4 4-4 4 4" transform={down ? 'rotate(180 12 12)' : undefined} />
  </svg>;
}

function JumpControls({ journal, ready }) {
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  useEffect(() => {
    if (!ready) return;
    const root = journal.current;
    const scroller = root.parentElement;
    const last = root.querySelector('.timeline-list')?.lastElementChild
      ?? root.querySelector('.chapter-creation')?.lastElementChild;
    let frame;

    function update() {
      frame = undefined;
      const { scrollTop, scrollHeight, clientHeight } = scroller;
      const atStart = scrollTop <= 2;
      let atEnd = scrollHeight - clientHeight - scrollTop <= 2;
      if (!atEnd && last && getComputedStyle(scroller).scrollSnapType !== 'none') {
        const bounds = last.getBoundingClientRect();
        const top = bounds.top - scroller.getBoundingClientRect().top;
        const centered = getComputedStyle(last).scrollSnapAlign === 'center';
        atEnd = bounds.height <= clientHeight + 2
          && top <= (centered ? (clientHeight - bounds.height) / 2 : 0) + 2;
      }
      setEdges((current) => current.atStart === atStart && current.atEnd === atEnd
        ? current : { atStart, atEnd });
    }

    function schedule() {
      if (frame === undefined) frame = requestAnimationFrame(update);
    }

    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    observer.observe(scroller);
    scroller.addEventListener('scroll', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scroller.removeEventListener('scroll', schedule);
    };
  }, [journal, ready]);

  function jump(toEnd) {
    const scroller = journal.current.parentElement;
    scroller.focus({ preventScroll: true });
    scroller.scrollTo({ top: toEnd ? scroller.scrollHeight : 0, behavior: 'instant' });
  }

  if (!ready) return null;
  return <div className="journey-jumps" role="group" aria-label="Jump to a timeline edge">
    {!edges.atStart && <button type="button" onClick={() => jump(false)}
      aria-label="Scroll to start"><JumpArrow /></button>}
    {!edges.atEnd && <button type="button" onClick={() => jump(true)}
      aria-label="Scroll to end"><JumpArrow down /></button>}
  </div>;
}

function App() {
  const [snapshot, setSnapshot] = useState(undefined);
  const ready = snapshot !== undefined;
  const journal = useReadingPosition(ready);
  useSceneMotion(journal, ready);
  useRecapTransitions(journal, ready);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    fetch(base + 'characters.json', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .catch(() => null)
      .then((data) => {
        if (active) setSnapshot(Array.isArray(data?.heroes) && data.heroes.length ? data : null);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);
  const heroes = snapshot?.heroes ?? roster;
  return <div className="recap-scroll" role="region" tabIndex={0} aria-label="Adventure milestones">
    <main className="journal" data-recap-ready={ready || undefined} ref={journal} style={{ '--frame-ratio': sceneRatio }}>
      <h1 className="visually-hidden">Our Little Adventure</h1>
      <Creation />
      <Timeline heroes={heroes} snapshot={snapshot} />
    </main>
    <JumpControls journal={journal} ready={ready} />
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
