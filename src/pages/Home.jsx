import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider.jsx';
import ReadMore from '../components/ReadMore.jsx';
import HeightWeightTable from '../components/HeightWeightTable.jsx';
import SplitCard from '../components/SplitCard.jsx';
import { useFitness } from '../context/FitnessContext.jsx';
import { EXERCISES, SPLITS } from '../data/fitnessData.jsx';
import { routineSummary } from '../utils/routineHelpers.jsx';

const scrollTo = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function Home() {
  const navigate = useNavigate();
  const { routine, selectedSplitId, loadSplit, openTrial } = useFitness();

  // Local UI state: no other screen cares about this.
  const [pendingSplitId, setPendingSplitId] = useState(null);

  const summary = useMemo(() => routineSummary(routine), [routine]);

  const confirmLoad = (split) => {
    loadSplit(split);
    setPendingSplitId(null);
    navigate('/routine');
  };

  // Loading a split replaces the routine, so ask first if there is one.
  const handleLoad = (split) => {
    if (routine.length > 0) setPendingSplitId(split.id);
    else confirmLoad(split);
  };

  return (
    <>
      <section className="container hero">
        <div className="hero-copy">
          <p className="eyebrow">Splits · Routine · Diet tracker</p>
          <h1>
            Build a week
            <br />
            you're <span className="marker">proud of.</span>
          </h1>
          <ReadMore
            className="hero-text"
            lines={3}
            limit={110}
            text="Start from a proven weekly split or build your own routine move by move. Everything saves on this device. Want to track food too? Create a free local account and the diet tracker turns your weight into daily calorie and protein targets."
          />
          <div className="hero-actions">
            <Link to="/routine" className="btn btn-dark">
              {routine.length ? 'Open my routine' : 'Build my routine'}
              <span aria-hidden="true">→</span>
            </Link>
            <button type="button" className="btn btn-ghost" onClick={() => scrollTo('splits')}>
              See the splits
            </button>
            <button type="button" className="btn btn-lime" onClick={openTrial}>
              Free trial
            </button>
          </div>
          <dl className="hero-stats">
            <div>
              <dt>3</dt>
              <dd>Recommended splits</dd>
            </div>
            <div>
              <dt>{EXERCISES.length}</dt>
              <dd>Basic exercises</dd>
            </div>
            <div>
              <dt>7-day</dt>
              <dd>Routine builder</dd>
            </div>
          </dl>
        </div>

        <figure className="hero-media">
          <HeroSlider />
          <span className="hero-sticker">Beginner friendly</span>
          <figcaption className="hero-status">
            {routine.length ? (
              <>
                <span>Your week so far</span>
                <strong>
                  {summary.trainingDays} training {summary.trainingDays === 1 ? 'day' : 'days'} ·{' '}
                  {summary.exercises} exercises
                </strong>
                <Link to="/routine">Keep editing →</Link>
              </>
            ) : (
              <>
                <span>Start where you are</span>
                <strong>Three days a week is plenty to make real progress.</strong>
              </>
            )}
          </figcaption>
        </figure>
      </section>

      <section className="how-it-works" aria-label="How it works">
        <div className="container">
          <ol>
            <li>
              <span>01</span> Choose a split that fits your week
            </li>
            <li>
              <span>02</span> Swap moves and set your sets &amp; reps
            </li>
            <li>
              <span>03</span> Train, rest, and repeat next week
            </li>
          </ol>
        </div>
      </section>

      <section className="container section" id="splits">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Recommended splits</p>
            <h2>How many days can you actually train?</h2>
          </div>
          <p>
            All three work. The right one is the one you can repeat on a busy week, not the
            one that looks best on paper. Load a split and change anything you like.
          </p>
        </div>

        <div className="split-grid">
          {SPLITS.map((split, index) => (
            <SplitCard
              key={split.id}
              split={split}
              index={index}
              isCurrent={selectedSplitId === split.id}
              needsConfirm={pendingSplitId === split.id}
              onLoad={handleLoad}
              onConfirm={confirmLoad}
              onCancel={() => setPendingSplitId(null)}
            />
          ))}
        </div>
      </section>

      <section className="container perks-band" aria-label="Why train with us">
        <ul className="perks">
          {[
            ['Free first session', 'Meet a trainer before you pay'],
            ['Beginner-friendly splits', '3, 4 and 5-day plans'],
            ['Saved on your device', 'No sign-up for the routine'],
            ['Free diet tracker', 'Calories and protein goals'],
          ].map(([title, text]) => (
            <li key={title}>
              <span className="perk-check" aria-hidden="true">✓</span>
              <div>
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="trial-banner">
          <div>
            <p className="eyebrow">New here?</p>
            <h2>Your first session is free.</h2>
            <p>
              Walk into our Rajpura gym, meet a trainer, and try the equipment before you pay for
              anything. Takes one minute to book.
            </p>
          </div>
          <button type="button" className="btn btn-lime" onClick={openTrial}>
            Book free trial
          </button>
        </div>
      </section>

      <section className="guide-section" id="guide">
        <div className="container section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Height–weight guide</p>
              <h2>A rough healthy range for your height</h2>
            </div>
            <p>
              Based on a BMI of 18.5 to 24.9, the band used for healthy adults. Treat it as
              a screening guide, not a verdict — it cannot tell muscle from fat. Create an
              account and the tracker checks you against it and suggests a goal.
            </p>
          </div>

          <HeightWeightTable />

          <p className="guide-note">
            Below 18.5 is usually read as underweight — you may be undernourished. From 25
            to 29.9 is overweight, and 30 or more is obese. Very muscular people often read
            high without carrying much fat, so use the range as a prompt rather than a
            score.
          </p>
        </div>
      </section>
    </>
  );
}
