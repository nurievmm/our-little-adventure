import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LazyMotion, domAnimation, useMotionValue, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import roster from './roster.json';
import stagePlates from './stage-plates.json';
import { isIllustratedMilestone, journeyMilestones, validTime } from './timeline.js';
import { eventPainting, formations, heroPainting, painting } from './illustrations.js';
import { encounterCaptions, heldMilestones, milestoneCaption, rightCaptionScenes, sceneEffects } from './story-captions.js';
import { useReadingPosition } from './useReadingPosition.js';
import { useRecapTransitions } from './useRecapTransitions.js';
import { useDesktopMotion, useSceneMotion } from './useSceneMotion.js';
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
  const opacity = useTransform(progress, range, [0, 1], ease);
  return <m.div className="viper-depth-layer" style={{ x, y, opacity }}>
    <img {...image} className={className} alt="" />
  </m.div>;
}

function ViperDepth({ image, alt, progress }) {
  const cavernX = useTransform(progress, [.02, .44], ['-.85%', '0%'], { ease: easeReveal });
  const cavernScale = useTransform(progress, [.02, .44], [1.026, 1], { ease: easeReveal });
  return <>
    <m.div className="viper-depth-cavern" style={{ x: cavernX, scale: cavernScale }}>
      <img {...image} src={base + viperCavern} alt={alt} />
    </m.div>
    <div className="viper-depth" aria-hidden="true">
      <ViperLayer image={image} progress={progress} range={[.30, .54]} from={['-1.6%', '.6%']}
        className="viper-depth-ledge" />
      <ViperLayer image={image} progress={progress} range={[.56, .75]} from={['-2.5%', '1.4%']}
        className="viper-depth-fire" />
    </div>
  </>;
}

function plateFor(art) {
  const panel = stagePlates[art?.key]?.[art.panel];
  if (!panel) return;
  const [sheet, position, focus] = panel;
  return { file: `art/stage-settings-${sheet + 1}.webp`, width: 1440, height: 960, columns: 3, rows: 3,
    panel: position, focus };
}

function StorySubject({ image, progress, focus, foreground }) {
  const ease = { ease: easeReveal };
  const entry = useTransform(progress, foreground ? [.38, .68] : [.22, .58], [0, 1], ease);
  const x = useTransform(progress, foreground ? [.38, .72] : [.22, .65], [foreground ? '-1.1%' : '-2.2%', '0%'], ease);
  const y = useTransform(progress, foreground ? [.38, .72] : [.22, .65], [foreground ? '1.2%' : '.7%', '0%'], ease);
  const [cx, cy, rx, ry] = focus;
  const maskImage = `radial-gradient(ellipse ${rx}% ${ry}% at ${cx}% ${cy}%, black 47%, #000e 65%, transparent 100%)`;
  return <m.div className="story-stage-subject" aria-hidden="true" style={{ opacity: entry, x, y, maskImage }}>
    <img {...image} alt="" />
  </m.div>;
}

function StoryStage({ image, alt, setting, progress, eager, atmosphere }) {
  const ease = { ease: easeReveal };
  const complete = useTransform(progress, [.60, .80], [0, 1], ease);
  const settingX = useTransform(progress, [.02, .66], ['-.8%', '0%'], ease);
  const settingScale = useTransform(progress, [.02, .66], [1.035, 1], ease);
  const shimmer = useTransform(progress, [.58, .73, .94], [0, .7, 0], ease);
  const shimmerY = useTransform(progress, [.58, .94], ['4%', '-5%'], ease);
  const [subject, detail] = setting?.focus ?? [[50, 55, 55, 62]];
  const [cx, cy] = subject;
  const settingStyle = setting && {
    '--art-x': setting.panel % setting.columns, '--art-y': Math.floor(setting.panel / setting.columns),
    '--art-columns': setting.columns, '--art-rows': setting.rows,
  };
  return <>
    <m.div className="story-stage-setting" aria-hidden="true" style={{ ...settingStyle, x: settingX, scale: settingScale }}>
      {setting && <img src={base + setting.file} width={setting.width} height={setting.height}
        alt="" loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'auto' : 'async'}
        fetchPriority={eager ? 'high' : undefined} />}
    </m.div>
    <StorySubject image={image} progress={progress} focus={subject} />
    {detail && <StorySubject image={image} progress={progress} focus={detail} foreground />}
    <m.div className="story-stage-finish" style={{ opacity: complete }}>
      <img {...image} alt={alt} />
    </m.div>
    {atmosphere && <m.span className="story-stage-light" aria-hidden="true"
      style={{ opacity: shimmer, y: shimmerY, '--light-x': cx + '%', '--light-y': cy + '%' }} />}
  </>;
}

function StoryHeading({ progress, viper, children }) {
  const start = viper ? .78 : .82;
  const end = viper ? .95 : .97;
  const opacity = useTransform(progress, [start, end], [0, 1], { ease: easeReveal });
  const y = useTransform(progress, [start, end], [9, 0], { ease: easeReveal });
  const pointerEvents = useTransform(progress, value => value >= start + .04 ? 'auto' : 'none');
  return <m.header className={'milestone-heading motion-heading' + (viper ? ' viper-heading' : '')}
    style={{ opacity, y, pointerEvents }}>
    {children}
  </m.header>;
}

function useStageProgress(registry, key, animated, initial = 0) {
  const progress = useMotionValue(initial);
  useEffect(() => {
    if (!animated) return;
    registry.set(key, progress);
    return () => registry.delete(key);
  }, [registry, key, progress, animated]);
  return animated ? progress : undefined;
}

function StoryArt({ art, alt = '', eager = false, framed = false, effect, progress, setting, viper }) {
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
      {viper
        ? <ViperDepth image={image} alt={alt} progress={progress} />
        : progress
          ? <StoryStage image={image} alt={alt} setting={setting} progress={progress} eager={eager} atmosphere={!effect} />
          : <img {...image} alt={alt} fetchPriority={eager ? 'high' : undefined} />}
      {effect && <span className="story-art-motes" aria-hidden="true" />}
      {effect && <span className="story-art-atmosphere" aria-hidden="true" />}
    </div>
  </div>;
}

function Formation({ art, effect, race, members, first, registry, animated }) {
  const key = 'formation/' + art;
  const progress = useStageProgress(registry, key, animated, first ? 1 : 0);
  const portrait = painting(art);
  const setting = animated ? plateFor(portrait) : undefined;
  return <figure data-reading-stop={key} className={'formation formation-' + art + (animated ? ' staged-scene' : '')} aria-label={race}>
    <div className="scene-backdrop" aria-hidden="true"><StoryArt art={setting ?? portrait} /></div>
    <StoryArt art={portrait} eager={first} framed effect={animated ? effect : undefined} progress={progress} setting={setting} />
    <figcaption className="formation-caption">
      <ul className="formation-members" style={{ '--party-size': members.length }}>
        {members.map((name) => <li className="arrival" key={name}><h3>{name}</h3></li>)}
      </ul>
    </figcaption>
  </figure>;
}

function Creation({ registry, animated }) {
  return <section className="chapter chapter-creation" aria-labelledby="creation-title">
    <h2 id="creation-title" className="visually-hidden">Company roster</h2>
    {formations.map((formation, index) => <Formation key={formation.art} {...formation}
      first={index === 0} registry={registry} animated={animated} />)}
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

function Scene({ event, roster, registry, animated }) {
  const progress = useStageProgress(registry, event.key, animated);
  const painting = eventPainting(event, roster);
  const art = painting ?? (event.hero && heroPainting(event.hero.name, event.hero.level));
  const subject = event.hero?.name ?? event.title;
  const encounter = encounterCaptions[painting?.key];
  const effect = animated ? sceneEffects[painting?.key] : undefined;
  const viper = effect === 'viper';
  const setting = animated ? plateFor(art) : undefined;
  const title = milestoneCaption(event, encounter);
  const heading = <>
    {event.dungeon && <p className="eyebrow">{event.dungeon}</p>}
    <h3>{title}</h3>
    {event.screenshot && <div className="milestone-details">
      <MilestoneScreenshot screenshot={event.screenshot} title={event.title} />
    </div>}
  </>;
  const captionSide = encounter?.captionSide ?? (rightCaptionScenes.has(event.key) ? 'right' : undefined);
  return <article className="milestone">
    <div className="scene-backdrop" aria-hidden="true">
      <StoryArt art={viper ? { ...art, file: viperCavern, revision: undefined } : setting ?? art} />
    </div>
    <div className="milestone-frame">
      <StoryArt art={art} alt={art?.alt ?? 'Illustration of ' + subject} framed effect={effect}
        progress={progress} setting={setting} viper={viper} />
      <EventTime event={event} />
      <div className="milestone-copy" data-caption-side={captionSide}>
        {animated
          ? <StoryHeading progress={progress} viper={viper}>{heading}</StoryHeading>
          : <header className="milestone-heading">{heading}</header>}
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

function Timeline({ heroes, snapshot, registry, animated }) {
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
        data-scene-hold={animated && heldMilestones.has(event.key) ? '' : undefined}
        className={'timeline-entry entry-' + event.kind + (animated ? ' staged-scene' : '')}>
        <Scene event={event} roster={byName} registry={registry} animated={animated} />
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
  const registry = useRef(new Map()).current;
  const animated = useDesktopMotion();
  useSceneMotion(journal, ready, registry, animated);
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
      <Creation registry={registry} animated={animated} />
      <Timeline heroes={heroes} snapshot={snapshot} registry={registry} animated={animated} />
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<LazyMotion features={domAnimation}><App /></LazyMotion>);
