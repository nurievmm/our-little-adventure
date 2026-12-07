import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LazyMotion, domAnimation, useMotionTemplate, useMotionValue, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import roster from './roster.json';
import { isIllustratedMilestone, journeyMilestones, validTime } from './timeline.js';
import { eventPainting, formations, heroPainting, painting } from './illustrations.js';
import { encounterCaptions, heldMilestones, milestoneCaption, rightCaptionScenes, sceneEffects } from './story-captions.js';
import { useReadingPosition } from './useReadingPosition.js';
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

function easeReveal(progress) {
  return progress * progress * (3 - 2 * progress);
}

const viperCavern = 'art/paint-lailah-viper-cavern.webp';

function ViperLayer({ image, progress, range, from, className }) {
  const ease = { ease: easeReveal };
  const x = useTransform(progress, range, [from[0], '0%'], ease);
  const y = useTransform(progress, range, [from[1], '0%'], ease);
  const clearEdge = useTransform(progress, range, [-42, 102], ease);
  const mistEdge = useTransform(progress, range, [-2, 142], ease);
  const maskImage = useMotionTemplate`linear-gradient(112deg, black ${clearEdge}%, transparent ${mistEdge}%)`;
  return <m.div className="viper-depth-layer" style={{ x, y, maskImage }}>
    <img {...image} className={className} alt="" />
  </m.div>;
}

function ViperDepth({ image, alt, progress }) {
  const cavernX = useTransform(progress, [.02, .44], ['-.85%', '0%'], { ease: easeReveal });
  const cavernScale = useTransform(progress, [.02, .44], [1.026, 1], { ease: easeReveal });
  return <>
    <m.picture className="viper-depth-cavern" style={{ x: cavernX, scale: cavernScale }}>
      <source media="(prefers-reduced-motion: no-preference)" srcSet={base + viperCavern} />
      <img {...image} alt={alt} />
    </m.picture>
    <div className="viper-depth" aria-hidden="true">
      <ViperLayer image={image} progress={progress} range={[.30, .54]} from={['-1.6%', '.6%']}
        className="viper-depth-ledge" />
      <ViperLayer image={image} progress={progress} range={[.56, .75]} from={['-2.5%', '1.4%']}
        className="viper-depth-fire" />
    </div>
  </>;
}

function ViperHeading({ dungeon, title, progress, children }) {
  const opacity = useTransform(progress, [.78, .95], [0, 1], { ease: easeReveal });
  const y = useTransform(progress, [.78, .95], [9, 0], { ease: easeReveal });
  const pointerEvents = useTransform(progress, value => value >= .82 ? 'auto' : 'none');
  return <m.header className="milestone-heading viper-heading" style={{ opacity, y, pointerEvents }}>
    {dungeon && <p className="eyebrow">{dungeon}</p>}
    <h3>{title}</h3>
    {children}
  </m.header>;
}

function StoryArt({ art, alt = '', eager = false, framed = false, effect, viperProgress }) {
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
  return <div className="story-art" data-art-effect={effect} style={{
    '--art-ratio': ratio, '--art-columns': columns, '--art-rows': rows,
    '--art-x': panel % columns, '--art-y': Math.floor(panel / columns),
    '--art-feather-direction': narrow ? 'to right' : 'to bottom',
  }}>
    {needsBleed && <div className="story-art-bleed" data-axis={narrow ? 'inline' : 'block'} aria-hidden="true">
      <div className="story-art-panel"><img {...image} alt="" /></div>
      <div className="story-art-panel"><img {...image} alt="" /></div>
    </div>}
    <div className="story-art-panel">
      {viperProgress
        ? <ViperDepth image={image} alt={alt} progress={viperProgress} />
        : <img {...image} alt={alt} fetchPriority={eager ? 'high' : undefined} />}
      {effect && <span className="story-art-motes" aria-hidden="true" />}
      {effect && <span className="story-art-atmosphere" aria-hidden="true" />}
    </div>
  </div>;
}

function Creation() {
  return <section className="chapter chapter-creation" aria-labelledby="creation-title">
    <h2 id="creation-title" className="visually-hidden">Company roster</h2>
    {formations.map(({ art, effect, race, members }, index) => {
      const portrait = painting(art);
      return <figure key={art} data-reading-stop={'formation/' + art}
        className={'formation formation-' + art} aria-label={race}>
        <div className="scene-backdrop" aria-hidden="true"><StoryArt art={portrait} /></div>
        <StoryArt art={portrait} eager={index === 0} framed effect={effect} />
        <figcaption className="formation-caption">
          <ul className="formation-members" style={{ '--party-size': members.length }}>
            {members.map((name) => <li className="arrival" key={name}>
              <h3>{name}</h3>
            </li>)}
          </ul>
        </figcaption>
      </figure>;
    })}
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

function Scene({ event, roster, viperProgress }) {
  const painting = eventPainting(event, roster);
  const art = painting ?? (event.hero && heroPainting(event.hero.name, event.hero.level));
  const subject = event.hero?.name ?? event.title;
  const encounter = encounterCaptions[painting?.key];
  const effect = sceneEffects[painting?.key];
  const layered = effect === 'viper';
  const title = milestoneCaption(event, encounter);
  const screenshot = event.screenshot && <div className="milestone-details">
    <MilestoneScreenshot screenshot={event.screenshot} title={event.title} />
  </div>;
  const captionSide = encounter?.captionSide ?? (rightCaptionScenes.has(event.key) ? 'right' : undefined);
  return <article className="milestone">
    <div className="scene-backdrop" aria-hidden="true">
      <StoryArt art={layered ? { ...art, file: viperCavern, revision: undefined } : art} />
    </div>
    <div className="milestone-frame">
      <StoryArt art={art} alt={art?.alt ?? 'Illustration of ' + subject} framed effect={effect}
        viperProgress={layered ? viperProgress : undefined} />
      <EventTime event={event} />
      <div className="milestone-copy" data-caption-side={captionSide}>
        {layered
          ? <ViperHeading dungeon={event.dungeon} title={title} progress={viperProgress}>
              {screenshot}
            </ViperHeading>
          : <>
              <header className="milestone-heading">
                {event.dungeon && <p className="eyebrow">{event.dungeon}</p>}
                <h3>{title}</h3>
              </header>
              {screenshot}
            </>}
        {event.members?.length > 0 && <Party members={event.members} positions={encounter?.names} />}
      </div>
    </div>
  </article>;
}

function TextMilestone({ event }) {
  const participants = event.hero?.name ?? event.members?.join(', ');
  return <article className="text-milestone">
    <EventTime event={event} />
    {event.dungeon && <p>{event.dungeon}</p>}
    <h3>{event.title}</h3>
    {participants && <p>{participants}</p>}
  </article>;
}

function Timeline({ heroes, snapshot, viperProgress }) {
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
        data-scene-hold={heldMilestones.has(event.key) ? '' : undefined} className={'timeline-entry entry-' + event.kind}>
        <Scene event={event} roster={byName} viperProgress={viperProgress} />
      </li>)}
      {textOnly.map((event) => <li key={event.key} data-reading-stop={event.key} className="text-milestone-entry">
        <TextMilestone event={event} />
      </li>)}
    </ol>
  </section>;
}

function App() {
  const [snapshot, setSnapshot] = useState(undefined);
  const ready = snapshot !== undefined;
  const journal = useReadingPosition(ready);
  const viperProgress = useMotionValue(1);
  useSceneMotion(journal, ready, viperProgress);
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
  return <main className="journal" ref={journal} style={{ '--frame-ratio': sceneRatio }}>
    <h1 className="visually-hidden">Our Little Adventure</h1>
    <Creation />
    <Timeline heroes={heroes} snapshot={snapshot} viperProgress={viperProgress} />
  </main>;
}

createRoot(document.getElementById('root')).render(<LazyMotion features={domAnimation}><App /></LazyMotion>);
