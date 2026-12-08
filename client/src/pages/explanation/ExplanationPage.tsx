import { Link, useParams } from "react-router-dom";

import Navigation from "../../components/navigation/Navigation";
import {
  DEFAULT_METRIC,
  EXPLANATION_CONTENT,
  METRIC_ORDER,
  ScaleTone,
  isMetricSlug,
} from "../../data/explanationData";
import { useTheme } from "../../hooks/useTheme";
import styles from "./ExplanationPage.module.css";

const TONE_BAR_CLASS: Record<ScaleTone, string> = {
  high: styles.toneHighBar,
  low: styles.toneLowBar,
  ideal: styles.toneIdealBar,
  cool: styles.toneCoolBar,
};

const TONE_TEXT_CLASS: Record<ScaleTone, string> = {
  high: styles.toneHighText,
  low: styles.toneLowText,
  ideal: styles.toneIdealText,
  cool: styles.toneCoolText,
};

export default function ExplanationPage() {
  const { metric } = useParams<{ metric?: string }>();
  const activeSlug = isMetricSlug(metric) ? metric : DEFAULT_METRIC;
  const content = EXPLANATION_CONTENT[activeSlug];
  const { theme } = useTheme();

  // Desktop vertical scale places the highest range at the top
  const desktopSegments = [...content.scale.segments].reverse();

  return (
    <div className={styles.pageWrapper} data-theme={theme}>
      <div className={styles.navbarSlot}>
        <Navigation />
      </div>

      <div className={styles.desktopGrid}>
        {/* Mobile Horizontal Page Switcher */}
        <nav className={styles.mobileNavRow} aria-label="Explanation pages">
          <Link to="/dashboard" className={styles.mobilePill}>
            Dashboard
          </Link>
          {METRIC_ORDER.map((slug) => {
            const item = EXPLANATION_CONTENT[slug];
            const isActive = slug === activeSlug;
            return (
              <Link
                key={slug}
                to={`/explanation/${slug}`}
                className={`${styles.mobilePill} ${isActive ? styles.mobilePillActive : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                {item.mobileLabel}
              </Link>
            );
          })}
        </nav>

        {/* Page Title & Subtitle */}
        <header className={styles.headerBlock}>
          <h1 className={styles.pageTitle}>{content.title}</h1>
          <p className={styles.pageSubtitle}>{content.subtitle}</p>
        </header>

        {/* Mobile Compact Horizontal Scale */}
        <section
          className={styles.mobileScaleCard}
          aria-label={content.scale.title}
        >
          <div className={styles.mobileScaleHeader}>
            <span className={styles.mobileScaleTitle}>
              {content.scale.title}
            </span>
            <span className={styles.mobileIdealPill}>
              {content.scale.idealLabel}
            </span>
          </div>

          <div className={styles.horizontalScaleGrid}>
            {content.scale.segments.map((seg) => (
              <div
                key={seg.range}
                className={styles.horizontalScaleCol}
                style={{ flexGrow: seg.weight, flexBasis: 0 }}
              >
                <div
                  className={`${styles.horizontalBar} ${TONE_BAR_CLASS[seg.tone]}`}
                />
                <div
                  className={`${styles.horizontalLabelBox} ${seg.isIdeal ? styles.horizontalLabelIdeal : ""}`}
                >
                  <span className={styles.horizontalRange}>{seg.range}</span>
                  <span
                    className={`${styles.horizontalZone} ${TONE_TEXT_CLASS[seg.tone]}`}
                  >
                    {seg.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Desktop Left Sidebar: Pages */}
        <aside className={styles.leftSidebar} aria-label="Pages navigation">
          <h2 className={styles.sidebarHeading}>Pages</h2>
          <Link to="/dashboard" className={styles.navItem}>
            <span className={styles.navDot} />
            <span>Dashboard</span>
          </Link>
          {METRIC_ORDER.map((slug) => {
            const item = EXPLANATION_CONTENT[slug];
            const isActive = slug === activeSlug;
            return (
              <Link
                key={slug}
                to={`/explanation/${slug}`}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className={styles.navDot} />
                <span>{item.navLabel}</span>
              </Link>
            );
          })}
        </aside>

        {/* Scrollable Static Explanation Content */}
        <main className={styles.scrollCard}>
          <div className={styles.summaryBox}>
            <div className={styles.summaryAccent} />
            <div className={styles.summaryContent}>
              <h2 className={styles.summaryTitle}>{content.summaryTitle}</h2>
              <p className={styles.summaryBody}>{content.summaryBody}</p>
            </div>
          </div>

          <section className={styles.section}>
            <h2 className={styles.sectionTitleLarge}>
              {content.primarySection.heading}
            </h2>
            <p className={styles.sectionLead}>{content.primarySection.lead}</p>
            <ul className={styles.bulletList}>
              {content.primarySection.bullets.map((bullet) => (
                <li key={bullet.title} className={styles.bulletItem}>
                  <span className={styles.bulletDot} />
                  <span>
                    <strong>{bullet.title}:</strong> {bullet.description}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div className={styles.sectionDivider} />

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              {content.secondarySection.heading}
            </h2>
            <p className={styles.sectionLead}>
              {content.secondarySection.body}
            </p>
          </section>

          <div className={styles.sectionDivider} />

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              {content.preventionSection.heading}
            </h2>
            <ol className={styles.stepsList}>
              {content.preventionSection.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        </main>

        {/* Desktop Right InfoBar: Vertical Scale */}
        <aside className={styles.rightSidebar} aria-label={content.scale.title}>
          <div className={styles.scaleHeader}>
            <h2 className={styles.scaleTitle}>{content.scale.title}</h2>
            <p className={styles.scaleIdealLabel}>{content.scale.idealLabel}</p>
          </div>

          <div className={styles.verticalScale}>
            {desktopSegments.map((seg) => (
              <div
                key={seg.range}
                className={styles.scaleRow}
                style={{ flexGrow: seg.weight }}
              >
                <div
                  className={`${styles.scaleBarSegment} ${TONE_BAR_CLASS[seg.tone]}`}
                />
                <div
                  className={`${styles.scaleRowText} ${seg.isIdeal ? styles.scaleRowIdeal : ""}`}
                >
                  <span className={styles.scaleRange}>{seg.range}</span>
                  <span
                    className={`${styles.scaleZoneLabel} ${TONE_TEXT_CLASS[seg.tone]}`}
                  >
                    {seg.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.targetBox}>
            <span className={styles.targetTitle}>Comfort Target</span>
            <p className={styles.targetNote}>
              {content.scale.comfortTargetNote}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
