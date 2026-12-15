'use client';

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ArrowDown, RotateCcw, SearchX } from 'lucide-react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PageHead } from '@/components/v2/page/page-head';
import { SmartLink } from '@/components/v2/smart-link';
import { ContactSky } from '@/components/v2/home/contact-sky';
import { TrackPicker } from '@/components/scope/track-picker';
import { FeatureGroup } from '@/components/scope/feature-group';
import { FeatureFilter, type TierFilter } from '@/components/scope/feature-filter';
import { ReviewPanel } from '@/components/scope/review-panel';
import { StepNav } from '@/components/scope/step-nav';
import { SummaryRail, SummaryBar, type TrackTally } from '@/components/scope/summary-rail';
import { ScopeForm } from '@/components/scope/scope-form';
import { contactInfo } from '@/lib/constants';
import { getLenis } from '@/lib/v2/scroll';
import {
  scopeTracks,
  featureIdsForTrack,
  defaultFeatureIdsForTrack,
  buildScopeSummary,
  type ScopeFeature,
} from '@/lib/scope-catalog';
import {
  buildShareUrl,
  clearStoredScope,
  loadStoredScope,
  readScopeFromLocation,
  storeScope,
  stripScopeFromLocation,
} from '@/lib/scope-share';

/*
 * Build your project (Dec 2026 redesign). The same three-step scope builder,
 * in the white design: services as big pick cards, features as tick rows in
 * soft folding groups, a sticky ink summary rail on desktop and a fixed bar on
 * phones, then the review and the details form. All the selection, sharing,
 * saving and sending logic below is unchanged.
 */

const HOW = [
  { n: '01', t: 'Choose', p: 'Start with the services you need. Everything else stays hidden until you do.' },
  { n: '02', t: 'Refine', p: 'Tick features on and off. Items marked Core stay in, the build will not work without them.' },
  { n: '03', t: 'Send', p: 'Add your details. Your list reaches us instantly and we reply with pricing and a timeline.' },
];

/**
 * Scrolls the page to a y position through Lenis when it is running (desktop
 * with motion allowed), otherwise natively. A native smooth scroll fights
 * Lenis, so the two must not be mixed.
 */
function scrollToY(top: number, immediate = false) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(top, immediate ? { immediate: true } : { duration: 1.2 });
    return;
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: immediate || reduce ? 'auto' : 'smooth' });
}

/** Scrolls an element into view, clear of the site nav and the sticky step bar. */
function scrollToRef(ref: React.RefObject<HTMLElement | null>) {
  // aim at the step's heading rather than the section's top padding
  const el = ref.current?.querySelector('.bp-sh') ?? ref.current;
  if (!el) return;
  scrollToY(el.getBoundingClientRect().top + window.scrollY - 150);
}

/** Where a returning selection came from, so the notice can say so. */
type RestoreSource = 'link' | 'saved';

export function ScopeClient() {
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<ReadonlySet<string>>(
    () => new Set<string>()
  );
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [restoredFrom, setRestoredFrom] = useState<RestoreSource | null>(null);

  /* Filter state for step 02 */
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<TierFilter>('all');
  const [selectedOnly, setSelectedOnly] = useState(false);

  const tracksRef = useRef<HTMLElement>(null);
  const featuresRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  /* ── Restore & save ──────────────────────────────────────
     A scope in the address bar wins over a locally saved one — someone who
     opened a shared link means to see that selection, not their own. Once it
     is in state the parameter goes, so a reload cannot undo their edits. */

  const hydrated = useRef(false);
  /** Nothing is saved until the customer actually changes something. */
  const touched = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    const fromLink = readScopeFromLocation();
    const restored = fromLink ?? loadStoredScope();
    if (!restored) return;

    /* eslint-disable react-hooks/set-state-in-effect --
       The link and the saved copy are browser-only, so they cannot be read
       while rendering: the server has neither, and reading them in a state
       initialiser would make the first client render disagree with the HTML it
       is hydrating. Pulling state in from an external store on mount is what
       an effect is for, and this one runs exactly once. */
    setSelectedTracks(restored.tracks);
    setSelectedFeatures(new Set(restored.features));
    setRestoredFrom(fromLink ? 'link' : 'saved');
    /* eslint-enable react-hooks/set-state-in-effect */

    if (fromLink) {
      storeScope(restored);
      stripScopeFromLocation();
    }
  }, []);

  useEffect(() => {
    if (!touched.current) return;
    if (selectedTracks.length === 0) clearStoredScope();
    else storeScope({ tracks: selectedTracks, features: [...selectedFeatures] });
  }, [selectedTracks, selectedFeatures]);

  /* ── Selection logic ─────────────────────────────────────── */

  const toggleTrack = useCallback((trackId: string) => {
    touched.current = true;
    setSelectedTracks((prevTracks) => {
      const isOn = prevTracks.includes(trackId);
      const nextTracks = isOn
        ? prevTracks.filter((id) => id !== trackId)
        : [...prevTracks, trackId];

      setSelectedFeatures((prevFeatures) => {
        const next = new Set(prevFeatures);
        if (isOn) {
          // Dropping a service drops everything under it.
          for (const id of featureIdsForTrack(trackId)) next.delete(id);
        } else {
          for (const id of defaultFeatureIdsForTrack(trackId)) next.add(id);
        }
        return next;
      });

      return nextTracks;
    });
  }, []);

  const toggleFeature = useCallback((featureId: string) => {
    touched.current = true;
    setSelectedFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(featureId)) next.delete(featureId);
      else next.add(featureId);
      return next;
    });
  }, []);

  /**
   * Tick or clear a run of features at once. The caller passes the rows that
   * are actually on screen, so a filtered "All" cannot tick something hidden.
   * Core features never leave.
   */
  const setFeatures = useCallback((features: ScopeFeature[], on: boolean) => {
    touched.current = true;
    setSelectedFeatures((prev) => {
      const next = new Set(prev);
      for (const feature of features) {
        if (on) next.add(feature.id);
        else if (feature.tier !== 'core') next.delete(feature.id);
      }
      return next;
    });
  }, []);

  const handleCoreAttempt = useCallback(
    (title: string) => {
      showToast(`“${title}” is part of the core build, so it stays in.`);
    },
    [showToast]
  );

  const resetToRecommended = useCallback(() => {
    touched.current = true;
    setSelectedFeatures(
      new Set(selectedTracks.flatMap((id) => defaultFeatureIdsForTrack(id)))
    );
    showToast('Reset to our recommended selection.');
  }, [selectedTracks, showToast]);

  /** Wipes the selection, the saved copy and the notice, back to a blank page. */
  const startOver = useCallback(() => {
    touched.current = true;
    setSelectedTracks([]);
    setSelectedFeatures(new Set());
    setRestoredFrom(null);
    setQuery('');
    setTier('all');
    setSelectedOnly(false);
    clearStoredScope();
    stripScopeFromLocation();
    scrollToY(0);
  }, []);

  const clearFilters = useCallback(() => {
    setQuery('');
    setTier('all');
    setSelectedOnly(false);
  }, []);

  /* ── Derived values ──────────────────────────────────────── */

  // Catalog order, not click order.
  const activeTracks = useMemo(
    () => scopeTracks.filter((t) => selectedTracks.includes(t.id)),
    [selectedTracks]
  );

  const tallies: TrackTally[] = useMemo(
    () =>
      activeTracks.map((track) => ({
        id: track.id,
        title: track.title,
        selected: featureIdsForTrack(track.id).filter((id) =>
          selectedFeatures.has(id)
        ).length,
        total: featureIdsForTrack(track.id).length,
      })),
    [activeTracks, selectedFeatures]
  );

  const selectedCount = selectedFeatures.size;
  const totalCount = useMemo(
    () => activeTracks.reduce((n, t) => n + featureIdsForTrack(t.id).length, 0),
    [activeTracks]
  );

  const hasTracks = activeTracks.length > 0;

  const summary = useMemo(
    () => buildScopeSummary([...selectedFeatures]),
    [selectedFeatures]
  );

  /* ── Filtering ───────────────────────────────────────────
     Deferred so typing stays responsive while 225 rows re-filter. */

  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const isFiltering =
    normalizedQuery !== '' || tier !== 'all' || selectedOnly;

  /** Chosen services with their groups and rows narrowed to the filter. */
  const visibleTracks = useMemo(() => {
    if (!isFiltering) {
      return activeTracks.map((track) => ({
        track,
        groups: track.groups.map((group) => ({
          group,
          features: group.features,
        })),
      }));
    }

    return activeTracks
      .map((track) => ({
        track,
        groups: track.groups
          .map((group) => ({
            group,
            features: group.features.filter(
              (feature) =>
                (tier === 'all' || feature.tier === tier) &&
                (!selectedOnly || selectedFeatures.has(feature.id)) &&
                (normalizedQuery === '' ||
                  feature.title.toLowerCase().includes(normalizedQuery) ||
                  feature.desc.toLowerCase().includes(normalizedQuery))
            ),
          }))
          .filter((entry) => entry.features.length > 0),
      }))
      .filter((entry) => entry.groups.length > 0);
  }, [activeTracks, isFiltering, normalizedQuery, tier, selectedOnly, selectedFeatures]);

  const shownCount = useMemo(
    () =>
      visibleTracks.reduce(
        (n, entry) => n + entry.groups.reduce((m, g) => m + g.features.length, 0),
        0
      ),
    [visibleTracks]
  );

  /* ── Sharing ─────────────────────────────────────────────
     The link needs the address bar, which the server does not have. Guarded
     rather than deferred to an effect: nothing that shows the link is rendered
     until a service is chosen, and that cannot happen before hydration, so the
     server never renders a link to disagree with. */

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined' || selectedTracks.length === 0) return '';
    return buildShareUrl({
      tracks: selectedTracks,
      features: [...selectedFeatures],
    });
  }, [selectedTracks, selectedFeatures]);

  const copyLink = useCallback(async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 2400);
      showToast('Link copied. Opening it brings back this exact selection.');
    } catch {
      showToast(
        'Could not copy for you. The full link is in the box in step 03, ready to select.'
      );
    }
  }, [shareUrl, showToast]);

  /* ── Scroll tracking ─────────────────────────────────────
     Drives the step nav, and the mobile bar's target. Without the latter the
     bar's button always jumped to the details form, so a customer who had just
     picked their services was thrown past every feature they were meant to
     choose. */

  const [activeStep, setActiveStep] = useState(1);
  const [reachedFeatures, setReachedFeatures] = useState(false);
  const [pastForm, setPastForm] = useState(false);

  useEffect(() => {
    // Nothing to track until steps 02 and 03 exist. Whatever the last reading
    // was can stay: the nav and the bar that use it are unmounted, and the
    // effect re-measures the moment a service is chosen again.
    if (!hasTracks) return;

    const measure = () => {
      const line = window.innerHeight * 0.4;
      const sections = [tracksRef, featuresRef, formRef];

      let step = 1;
      sections.forEach((section, index) => {
        const top = section.current?.getBoundingClientRect().top;
        if (top !== undefined && top < line) step = index + 1;
      });
      setActiveStep(step);

      const featuresTop = featuresRef.current?.getBoundingClientRect().top;
      setReachedFeatures(
        featuresTop !== undefined && featuresTop < window.innerHeight * 0.5
      );

      // Past the end of the form the bar has nothing left to offer, and on a
      // phone it would sit over the contact block and the footer.
      const formBottom = formRef.current?.getBoundingClientRect().bottom;
      setPastForm(formBottom !== undefined && formBottom < window.innerHeight * 0.85);
    };

    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [hasTracks]);

  const jumpToStep = useCallback((step: number) => {
    scrollToRef(step === 1 ? tracksRef : step === 2 ? featuresRef : formRef);
  }, []);

  /* ── Keep scroll effects in step ─────────────────────────
     Steps 02 and 03 add and remove hundreds of rows, which moves everything
     below them (the sky block's scroll triggers included). Re-measure once
     the page settles after a change. */

  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let t: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(() => {
      if (t) clearTimeout(t);
      t = setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      if (t) clearTimeout(t);
    };
  }, []);

  /* ── Success screen ──────────────────────────────────────── */

  if (submitted) {
    return <ScopeSuccess />;
  }

  return (
    <div ref={rootRef}>
      <PageHead
        id="scope-hero-heading"
        eyebrow="Build your project"
        title={
          <>
            Tell us what <em>you need.</em>
          </>
        }
        lede="Pick your services, tick the features you want, and send it over. We price exactly what you selected, and nothing you didn't ask for."
        actions={
          <>
            <button type="button" className="btn btn-pri bp-dn" onClick={() => jumpToStep(1)}>
              Start with your services <ArrowDown aria-hidden="true" />
            </button>
            <SmartLink className="btn btn-line" href="/pricing">
              See pricing
            </SmartLink>
          </>
        }
      >
        <div className="wrap">
          <ol className="bp-how">
            {HOW.map((h) => (
              <li key={h.n}>
                <span className="bp-hn">
                  {h.n} <b>{h.t}</b>
                </span>
                <p>{h.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </PageHead>

      <div className="wrap bp-body">
        {/* Progress, only once there are steps to move between. A direct child
            of the body so it stays stuck across all three sections. */}
        {hasTracks && (
          <StepNav
            items={[
              { step: 1, label: 'Choose', enabled: true },
              { step: 2, label: 'Refine', enabled: true },
              { step: 3, label: 'Send', enabled: true },
            ]}
            active={activeStep}
            onJump={jumpToStep}
          />
        )}

        {restoredFrom && hasTracks && (
          <RestoreNotice
            source={restoredFrom}
            featureCount={selectedCount}
            trackCount={activeTracks.length}
            onDismiss={() => setRestoredFrom(null)}
            onStartOver={startOver}
          />
        )}

        {/* ── Step 01, services ─────────────────────────── */}
        <section ref={tracksRef} className="bp-step" aria-labelledby="step-services">
          <StepHeading
            eyebrow="Step 01"
            id="step-services"
            title="What are you looking for?"
            desc="Choose as many as apply. Each one opens its own list of features below."
          />
          <TrackPicker tracks={scopeTracks} selected={selectedTracks} onToggle={toggleTrack} />
        </section>

        {/* ── Step 02, features ─────────────────────────── */}
        {hasTracks && (
          <section ref={featuresRef} className="bp-step bp-in" aria-labelledby="step-features">
            <StepHeading
              eyebrow="Step 02"
              id="step-features"
              title="Which features do you need?"
              desc="We have pre-ticked what we would recommend. Untick anything you do not want, or search for something specific."
            />

            <div className="bp-two">
              <div className="bp-main">
                <FeatureFilter
                  query={query}
                  onQueryChange={setQuery}
                  tier={tier}
                  onTierChange={setTier}
                  selectedOnly={selectedOnly}
                  onSelectedOnlyChange={setSelectedOnly}
                  shownCount={shownCount}
                  totalCount={totalCount}
                  isFiltering={isFiltering}
                  onClear={clearFilters}
                />

                {visibleTracks.length === 0 ? (
                  <NoMatches query={query} onClear={clearFilters} />
                ) : (
                  <div className="bp-panels">
                    {visibleTracks.map(({ track, groups }, index) => (
                      <div key={track.id} data-testid={`track-panel-${track.id}`} className="bp-panel bp-in">
                        <div className="bp-ph">
                          <div>
                            <p className="bp-code">
                              {String(index + 1).padStart(2, '0')} / {track.code}
                            </p>
                            <h3>{track.title}</h3>
                          </div>
                          <button type="button" className="bp-mini" onClick={() => toggleTrack(track.id)}>
                            Remove
                          </button>
                        </div>

                        <div className="bp-groups">
                          {groups.map(({ group, features }) => (
                            <FeatureGroup
                              key={group.id}
                              group={group}
                              selected={selectedFeatures}
                              visibleFeatures={features}
                              forceOpen={isFiltering}
                              query={normalizedQuery}
                              onToggleFeature={toggleFeature}
                              onSetGroup={setFeatures}
                              onCoreAttempt={(f) => handleCoreAttempt(f.title)}
                              defaultOpen={group.features.some(
                                (f) => f.tier === 'core' || f.tier === 'recommended'
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sticky rail, parked below the step nav so the two never collide */}
              <aside className="bp-rail" aria-label="Your selection">
                <SummaryRail
                  tallies={tallies}
                  selectedCount={selectedCount}
                  totalCount={totalCount}
                  onContinue={() => scrollToRef(formRef)}
                  onReset={resetToRecommended}
                  onCopyLink={copyLink}
                  copied={copied}
                />
              </aside>
            </div>
          </section>
        )}

        {/* ── Step 03, details ──────────────────────────── */}
        {hasTracks && (
          <section ref={formRef} className="bp-step bp-in" aria-labelledby="step-details">
            <StepHeading
              eyebrow="Step 03"
              id="step-details"
              title="A few things we need."
              desc={`Sending ${selectedCount} selected feature${
                selectedCount === 1 ? '' : 's'
              } across ${activeTracks.length} service${
                activeTracks.length === 1 ? '' : 's'
              }.`}
            />

            <div className="bp-send">
              <ReviewPanel
                summary={summary}
                onRemove={toggleFeature}
                onCoreAttempt={handleCoreAttempt}
                onEdit={() => scrollToRef(featuresRef)}
                shareUrl={shareUrl}
                onCopyLink={copyLink}
                copied={copied}
              />

              <div className="bp-formwrap">
                <ScopeForm
                  selectedTracks={selectedTracks}
                  selectedFeatures={[...selectedFeatures]}
                  onSuccess={() => {
                    // The scope has been sent; resuming it on the next visit
                    // would only invite a duplicate enquiry.
                    clearStoredScope();
                    stripScopeFromLocation();
                    setSubmitted(true);
                  }}
                />
              </div>
            </div>
          </section>
        )}
      </div>

      <ContactSky />

      {/* Phone action bar, only while there is something to send */}
      {hasTracks && (
        <SummaryBar
          selectedCount={selectedCount}
          totalCount={totalCount}
          label={reachedFeatures ? 'Continue' : 'Pick features'}
          onContinue={() => scrollToRef(reachedFeatures ? formRef : featuresRef)}
          away={pastForm}
        />
      )}

      {/* Toast */}
      <div role="status" aria-live="polite" className={'bp-toast' + (hasTracks && !pastForm ? ' lift' : '')}>
        <div className={toast ? 'on' : undefined}>{toast ?? ''}</div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function StepHeading({
  eyebrow,
  title,
  desc,
  id,
}: {
  eyebrow: string;
  title: string;
  desc: string;
  id: string;
}) {
  return (
    <div className="bp-sh">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
      </div>
      <p className="lede">{desc}</p>
    </div>
  );
}

/**
 * Says plainly why the page did not open empty. Sitting above step 01 rather
 * than in a toast, because it is a state of the page, not an event that passed.
 */
function RestoreNotice({
  source,
  featureCount,
  trackCount,
  onDismiss,
  onStartOver,
}: {
  source: RestoreSource;
  featureCount: number;
  trackCount: number;
  onDismiss: () => void;
  onStartOver: () => void;
}) {
  return (
    <div className="note bp-restore" data-testid="restore-notice">
      <p>
        <b>{source === 'link' ? 'Opened from a shared link.' : 'Picked up where you left off.'}</b>{' '}
        {featureCount} feature{featureCount === 1 ? '' : 's'} across {trackCount} service
        {trackCount === 1 ? '' : 's'} are already ticked. Change anything you like, nothing is sent until you fill
        in step 03.
      </p>
      <div className="bp-ra">
        <button type="button" className="bp-mini" onClick={onStartOver}>
          <RotateCcw aria-hidden="true" />
          Start over
        </button>
        <button type="button" className="bp-mini ghost" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}

function NoMatches({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="bp-none" data-testid="no-matches">
      <SearchX aria-hidden="true" />
      <p className="bp-nt">
        {query.trim() === '' ? 'Nothing matches those filters.' : `Nothing matches “${query.trim()}”.`}
      </p>
      <p>
        Try a plainer word, or clear the filters to see every feature again. If we do not list what you need,
        describe it in step 03. We build it either way.
      </p>
      <button type="button" className="btn btn-line" onClick={onClear}>
        Reset filters
      </button>
    </div>
  );
}

function ScopeSuccess() {
  // The page just lost its three steps; start the thank-you at the top.
  useEffect(() => {
    scrollToY(0, true);
  }, []);

  return (
    <PageHead
      id="scope-done-heading"
      eyebrow="Sent"
      title={
        <>
          Received. <em>Thank you.</em>
        </>
      }
      lede="Your requirements are with the Invenex team, and a copy is on its way to your inbox. We will come back within two working days with pricing and a timeline built against exactly what you chose."
      actions={
        <>
          <a className="btn btn-pri" href={`mailto:${contactInfo.email}`}>
            Need us sooner? {contactInfo.email}
          </a>
          <SmartLink className="btn btn-line" href="/portfolio">
            See our work
          </SmartLink>
        </>
      }
    >
      <div className="bp-donegap" />
    </PageHead>
  );
}
