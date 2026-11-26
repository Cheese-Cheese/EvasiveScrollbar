/**
 * Generates ~4200px of tongue-in-cheek Dumbathon bait content, milestones, and final scorecard payoff.
 * @module modules/baitContent
 */

/**
 * Render the Dumbathon experiment narrative and milestone sections into container.
 *
 * @param {HTMLElement} container
 * @returns {{ updateMilestones: (progressPct: number) => void, updateScorecard: (stats: { escapes: number, catches: number, wheelViolations: number }) => void }}
 */
export function renderBaitContent(container) {
  container.innerHTML = `
    <div class="bait-column" id="bait-column">
      <section class="win-window" aria-labelledby="hero-title">
        <div class="win-titlebar">
          <span>DUMBATHON_STUDY_404.TXT — UX Research Briefing</span>
          <span class="win-titlebar-badge">0% DEPTH</span>
        </div>
        <div class="win-body">
          <span class="hero-kicker">Official Dumbathon A/B Experiment</span>
          <h1 id="hero-title">Why Should Your Scrollbar Sit Still Like a Doormat?</h1>
          <p>
            Every web browser assumes your vertical scrollbar wants to be dragged.
            For decades, scrollbars have silently endured mouse clicks, impatient flicks,
            and zero emotional validation. Today, Dumbathon Labs asks a bolder question:
            <strong>what if the scrollbar simply refused to cooperate?</strong>
          </p>
          <p>
            Use the tabs above to compare two schools of intentionally hostile UX:
          </p>
          <div class="ab-grid">
            <div class="ab-card">
              <h3>Tab 1: Simple (Instant Teleport)</h3>
              <p>
                Pure cold hostility. Approach within 115px and the scrollbar vanishes to the
                opposite edge in 0ms. Try the scroll wheel and receive a dry, joyless error toast.
              </p>
            </div>
            <div class="ab-card">
              <h3>Tab 2: Better (Running Scrollbar)</h3>
              <p>
                Artisanal anti-UX. Approach slowly and it sprouts legs in panic before sprinting
                across the viewport with dust puffs, skid-braking, and dramatic emergency sirens.
              </p>
            </div>
          </div>
          <div class="teaser-callout">
            Scroll all the way to the bottom to unlock the Certified Dumbathon Winner's Secret.
          </div>
        </div>
      </section>

      <div class="milestone-spacer">
        <div class="depth-marker">
          ▼ Keep chasing the scrollbar downward — Milestone 1 ahead (25%) ▼
        </div>
      </div>

      <section class="win-window milestone-card" data-milestone="25" aria-labelledby="m25-title">
        <div class="win-titlebar">
          <span>MILESTONE_25.DOC — Rule #1 of Anti-UX</span>
          <span class="win-titlebar-badge">25% MILESTONE</span>
        </div>
        <div class="win-body">
          <div class="milestone-progress-bar" aria-hidden="true">
            <div class="milestone-progress-fill" style="width: 25%"></div>
          </div>
          <h2 id="m25-title">Rule #1: Never Let the User Feel Comfortable</h2>
          <p>
            Notice how Tab 1 merely teleports instantly. You feel cheated, confused, maybe even
            mildly annoyed at the programmer. There is no anticipation, no comedy, no physical weight.
          </p>
          <p>
            Great comedy timing requires a <strong>telegraph</strong>. In Tab 2, entering the
            215px Alert Zone lets you watch the scrollbar grow legs and tremble before it bolts.
            You realize it is alive — and it is terrified of your cursor.
          </p>
        </div>
      </section>

      <div class="milestone-spacer">
        <div class="depth-marker">
          ▼ Halfway check: try cutting it off mid-sprint in Tab 2! ▼
        </div>
      </div>

      <section class="win-window milestone-card" data-milestone="50" aria-labelledby="m50-title">
        <div class="win-titlebar">
          <span>MILESTONE_50.DOC — Personality Beats Plain Hostility</span>
          <span class="win-titlebar-badge">50% MILESTONE</span>
        </div>
        <div class="win-body">
          <div class="milestone-progress-bar" aria-hidden="true">
            <div class="milestone-progress-fill" style="width: 50%"></div>
          </div>
          <h2 id="m50-title">Why Personality Beats Plain Hostility</h2>
          <p>
            A good prank respects physics. When Tab 2's scrollbar sprints across the screen, it leans
            10 degrees forward, kicks up dust puffs, and executes an emergency ambush reversal if you
            try to cut off its escape route before 65% progress.
          </p>
          <p>
            Pro tip: Use the <strong>Leg Style</strong> toggle in Tab 2 to compare Variant A
            (morphing the bottom 25% of the classic Windows 95 chrome into beveled legs) against
            Variant B (cartoon sneakers sprouting straight out from underneath).
          </p>
        </div>
      </section>

      <div class="milestone-spacer">
        <div class="depth-marker">
          ▼ 75% Depth approaching — Hold onto your thumb! ▼
        </div>
      </div>

      <section class="win-window milestone-card" data-milestone="75" aria-labelledby="m75-title">
        <div class="win-titlebar">
          <span>MILESTONE_75.DOC — The Psychology of Chasing Sneakers</span>
          <span class="win-titlebar-badge">75% MILESTONE</span>
        </div>
        <div class="win-body">
          <div class="milestone-progress-bar" aria-hidden="true">
            <div class="milestone-progress-fill" style="width: 75%"></div>
          </div>
          <h2 id="m75-title">The Psychology of Chasing UI Elements That Have Sneakers</h2>
          <p>
            Why did you keep scrolling this far? Because once a scrollbar refuses to be dragged,
            dragging it becomes a personal vendetta. Every escape increments your humiliation counter;
            every successful thumb grab feels like catching a greased pig in Windows 95.
          </p>
          <p>
            Wait until you hit 100% — the Certified Dumbathon Winner's Secret awaits right below
            this final stretch of aggressively spaced HTML.
          </p>
        </div>
      </section>

      <div class="milestone-spacer">
        <div class="depth-marker">
          ▼ Final 25% — Victory Payoff Directly Below ▼
        </div>
      </div>

      <section class="win-window milestone-card payoff-window" data-milestone="100" aria-labelledby="m100-title">
        <div class="win-titlebar">
          <span>WINNER_SECRET.EXE — 100% CERTIFIED VICTORY</span>
          <span class="win-titlebar-badge">100% PAYOFF</span>
        </div>
        <div class="win-body">
          <div class="milestone-progress-bar" aria-hidden="true">
            <div class="milestone-progress-fill" style="width: 100%"></div>
          </div>
          <h2 id="m100-title">🏆 You Outsmarted the Evasive Scrollbar!</h2>
          <p>
            Congratulations, persistent human. You actually dragged, cornered, or arrow-clicked
            all the way to the bottom of a 4,200px page that actively ran away from you.
          </p>
          <div class="secret-box">
            <strong>THE CERTIFIED DUMBATHON WINNER'S SECRET:</strong><br><br>
            People forgive almost any terrible UX if it makes them laugh within 3 seconds.
            Plain broken design feels like a bug; over-engineered, dramatic, bipedal broken
            design feels like a feature.
          </div>

          <div class="scorecard-grid" aria-label="Session Scorecard">
            <div class="scorecard-cell">
              <span class="score-num" id="payoff-escapes">0</span>
              <span class="score-lbl">Escapes</span>
            </div>
            <div class="scorecard-cell">
              <span class="score-num" id="payoff-catches">0</span>
              <span class="score-lbl">Catches</span>
            </div>
            <div class="scorecard-cell">
              <span class="score-num" id="payoff-violations">0</span>
              <span class="score-lbl">Wheel Violations</span>
            </div>
          </div>

          <div class="cheat-callout" id="payoff-cheat-callout" hidden>
            <strong>👀 I see what you did there (0 scrollbar catches)!</strong><br>
            Ask <strong>cheese-cheese</strong> for the code to enter for a real challenge.
          </div>

          <div class="payoff-actions">
            <button type="button" class="win95-btn" id="back-to-top-btn">
              [ Back to Top ]
            </button>
          </div>
        </div>
      </section>
    </div>
  `;

  const milestoneEls = Array.from(container.querySelectorAll('.milestone-card'));
  const escapesEl = container.querySelector('#payoff-escapes');
  const catchesEl = container.querySelector('#payoff-catches');
  const violationsEl = container.querySelector('#payoff-violations');
  const cheatCalloutEl = container.querySelector('#payoff-cheat-callout');
  const backToTopBtn = container.querySelector('#back-to-top-btn');

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /**
   * Highlight milestone windows as the user scrolls past their percentages.
   * @param {number} progressPct
   */
  function updateMilestones(progressPct) {
    for (const card of milestoneEls) {
      const target = Number(card.dataset.milestone || 0);
      card.classList.toggle('is-reached', progressPct >= target);
    }
  }

  /**
   * Update the bottom payoff scorecard metrics for the active tab.
   * @param {{ escapes: number, catches: number, wheelViolations: number }} stats
   * @param {{ showCheatCallout?: boolean }} [options]
   */
  function updateScorecard(stats, options = {}) {
    escapesEl.textContent = String(stats.escapes);
    catchesEl.textContent = String(stats.catches);
    violationsEl.textContent = String(stats.wheelViolations);
    cheatCalloutEl.hidden = !options.showCheatCallout;
  }

  return {
    updateMilestones,
    updateScorecard
  };
}
