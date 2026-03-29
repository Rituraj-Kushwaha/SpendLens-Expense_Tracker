import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    Sparkles,
    ShieldCheck,
    BellRing,
    BarChart3,
    Wallet,
    Clock3,
    Layers,
    ChevronDown,
    Globe,
    Rocket,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './LandingPage.css';

export default function LandingPage() {
    const { user } = useAuth();
    const heroRef = useRef(null);
    const previewRef = useRef(null);
    const [openFaqIndex, setOpenFaqIndex] = useState(0);
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => setReducedMotion(query.matches);
        sync();
        query.addEventListener('change', sync);
        return () => query.removeEventListener('change', sync);
    }, []);

    const benefitCards = useMemo(
        () => [
            {
                icon: ShieldCheck,
                title: 'Security-first architecture',
                text: 'Token-based auth, protected routes, and hardened workflows keep your billing data private.',
            },
            {
                icon: Clock3,
                title: 'Instant reminders',
                text: 'Catch due dates before they become penalties with alerts that surface at the right moment.',
            },
            {
                icon: BarChart3,
                title: 'Clear monthly insights',
                text: 'Understand where your money moves with visual trend analysis and category-level clarity.',
            },
            {
                icon: Layers,
                title: 'All bills, one control room',
                text: 'Subscriptions, utilities, loans, and one-time bills in a single clean workspace.',
            },
        ],
        []
    );

    const steps = useMemo(
        () => [
            {
                title: 'Create your account',
                text: 'Sign up in seconds and activate your personal dashboard.',
            },
            {
                title: 'Add bills and budgets',
                text: 'Import recurring expenses and set spending limits that match your lifestyle.',
            },
            {
                title: 'Track and optimize',
                text: 'Use reminders and analytics to stay ahead every month without the stress.',
            },
        ],
        []
    );

    const faqs = useMemo(
        () => [
            {
                question: 'Is SpendLens secure for financial tracking?',
                answer:
                    'Yes. SpendLens uses secure authentication, protected routes, and validated data flows designed for privacy-first billing management.',
            },
            {
                question: 'Can I track recurring and one-time bills together?',
                answer:
                    'Absolutely. You can manage recurring subscriptions, utilities, loan payments, and one-time expenses in one timeline.',
            },
            {
                question: 'Do I get alerts before due dates?',
                answer:
                    'Yes. Alerts are designed to surface upcoming payments with enough lead time so you can act before due dates.',
            },
            {
                question: 'Is there a free plan?',
                answer:
                    'Yes. The Starter plan is free and built for users who want immediate clarity without upfront commitment.',
            },
        ],
        []
    );

    const updateTrackedZone = (element, event, intensityX, intensityY) => {
        if (!element || reducedMotion) return;
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const clampedX = Math.min(1, Math.max(0, x));
        const clampedY = Math.min(1, Math.max(0, y));
        const rx = ((0.5 - clampedY) * intensityY).toFixed(2);
        const ry = ((clampedX - 0.5) * intensityX).toFixed(2);

        element.style.setProperty('--mx', String(clampedX));
        element.style.setProperty('--my', String(clampedY));
        element.style.setProperty('--rx', `${rx}deg`);
        element.style.setProperty('--ry', `${ry}deg`);
    };

    const resetTrackedZone = (element) => {
        if (!element) return;
        element.style.setProperty('--mx', '0.5');
        element.style.setProperty('--my', '0.5');
        element.style.setProperty('--rx', '0deg');
        element.style.setProperty('--ry', '0deg');
    };

    const handleTrackedMove = (event, intensityX = 12, intensityY = 10) => {
        updateTrackedZone(event.currentTarget, event, intensityX, intensityY);
    };

    const handleTrackedLeave = (event) => {
        resetTrackedZone(event.currentTarget);
    };

    useEffect(() => {
        const nodes = Array.from(document.querySelectorAll('.landing__reveal'));
        if (!nodes.length) return undefined;

        if (reducedMotion) {
            nodes.forEach((node) => node.classList.add('is-visible'));
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.22,
                rootMargin: '0px 0px -8% 0px',
            }
        );

        nodes.forEach((node) => observer.observe(node));

        return () => observer.disconnect();
    }, [reducedMotion]);

    const startUrl = user ? '/dashboard' : '/auth?mode=register';
    const secondaryUrl = user ? '/bills' : '/auth?mode=login';

    return (
        <div className="landing">
            <div className="landing__bg-glow landing__bg-glow--one" />
            <div className="landing__bg-glow landing__bg-glow--two" />
            <div className="landing__grid-overlay" />

            <header className="landing__nav">
                <div className="landing__brand">
                    <span className="landing__brand-mark">◉</span>
                    <span className="landing__brand-text">SpendLens</span>
                </div>
                <nav className="landing__links">
                    <a href="#why">Why SpendLens</a>
                    <a href="#how">How It Works</a>
                    <a href="#faq">FAQ</a>
                </nav>
                <div className="landing__actions">
                    {user ? (
                        <Link to="/dashboard" className="landing__btn landing__btn--ghost">Go to Dashboard</Link>
                    ) : (
                        <>
                            <Link to="/auth?mode=login" className="landing__btn landing__btn--ghost">Sign In</Link>
                            <Link to="/auth?mode=register" className="landing__btn landing__btn--solid">Create Account</Link>
                        </>
                    )}
                </div>
            </header>

            <main className="landing__hero">
                <section
                    ref={heroRef}
                    className="landing__hero-copy landing__tracked landing__reveal"
                    style={{ '--reveal-order': 0 }}
                    onMouseMove={(e) => updateTrackedZone(heroRef.current, e, 18, 14)}
                    onMouseLeave={() => resetTrackedZone(heroRef.current)}
                    aria-label="SpendLens hero"
                >
                    <div className="landing__badge">
                        <Sparkles size={14} />
                        Built for modern personal finance clarity
                    </div>
                    <h1>
                        Run your billing like
                        <span> a premium web suite</span>
                    </h1>
                    <p>
                        Track due dates, automate reminders, and turn monthly chaos into a clear system.
                        SpendLens gives you one command center for every payment decision.
                    </p>

                    <div className="landing__hero-cta">
                        <Link to={startUrl} className="landing__btn landing__btn--solid landing__btn--lg">
                            {user ? 'Open Workspace' : 'Get Started'} <ArrowRight size={16} />
                        </Link>
                        <Link to={secondaryUrl} className="landing__btn landing__btn--outline landing__btn--lg">
                            {user ? 'View Bills' : 'I already have an account'}
                        </Link>
                    </div>

                    <div className="landing__stats">
                        <div>
                            <strong>2 min</strong>
                            <span>to onboard</span>
                        </div>
                        <div>
                            <strong>Real-time</strong>
                            <span>alert engine</span>
                        </div>
                        <div>
                            <strong>Trusted</strong>
                            <span>secure workflow</span>
                        </div>
                    </div>
                </section>

                <div className="landing__interactive-row landing__reveal" style={{ '--reveal-order': 1 }}>
                    <section
                        id="preview"
                        ref={previewRef}
                        className="landing__visual landing__tracked"
                        onMouseMove={(e) => updateTrackedZone(previewRef.current, e, 20, 16)}
                        onMouseLeave={() => resetTrackedZone(previewRef.current)}
                    >
                        <div className="landing__window">
                            <div className="landing__window-top">
                                <span />
                                <span />
                                <span />
                            </div>
                            <div className="landing__window-body">
                                <aside className="landing__mock-nav">
                                    <div className="landing__mock-logo">SL</div>
                                    <div className="landing__mock-link landing__mock-link--active">Dashboard</div>
                                    <div className="landing__mock-link">Bills</div>
                                    <div className="landing__mock-link">Analytics</div>
                                    <div className="landing__mock-link">Alerts</div>
                                </aside>
                                <div className="landing__mock-content">
                                    <div className="landing__mock-kpi-row">
                                        <div className="landing__mock-kpi">
                                            <p>This Month</p>
                                            <h4>Rs 24,300</h4>
                                        </div>
                                        <div className="landing__mock-kpi">
                                            <p>Due This Week</p>
                                            <h4>3 bills</h4>
                                        </div>
                                        <div className="landing__mock-kpi">
                                            <p>Budget Health</p>
                                            <h4>On Track</h4>
                                        </div>
                                    </div>
                                    <div className="landing__mock-chart">
                                        <div className="landing__mock-bar" style={{ height: '44%' }} />
                                        <div className="landing__mock-bar" style={{ height: '72%' }} />
                                        <div className="landing__mock-bar" style={{ height: '55%' }} />
                                        <div className="landing__mock-bar" style={{ height: '86%' }} />
                                        <div className="landing__mock-bar" style={{ height: '62%' }} />
                                        <div className="landing__mock-bar" style={{ height: '77%' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <aside
                        className="landing__pulse-panel landing__tracked"
                        onMouseMove={(e) => handleTrackedMove(e, 14, 11)}
                        onMouseLeave={handleTrackedLeave}
                        aria-label="Interactive highlights"
                    >
                        <h3>Fast interface. Zero clutter.</h3>
                        <p>Everything you need to pay on time and improve month-over-month decisions.</p>

                        <div className="landing__pulse-grid">
                            <div className="landing__pulse-item">
                                <Rocket size={16} />
                                <div>
                                    <strong>High-speed workflow</strong>
                                    <span>Jump from overview to action in seconds</span>
                                </div>
                            </div>
                            <div className="landing__pulse-item">
                                <BellRing size={16} />
                                <div>
                                    <strong>Predictive reminders</strong>
                                    <span>Know what is due before it is urgent</span>
                                </div>
                            </div>
                            <div className="landing__pulse-item">
                                <Globe size={16} />
                                <div>
                                    <strong>Anywhere access</strong>
                                    <span>Use on mobile or desktop with the same clarity</span>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>

                <section id="why" className="landing__section landing__reveal" style={{ '--reveal-order': 2 }}>
                    <div className="landing__section-head">
                        <p className="landing__section-kicker">Why choose SpendLens</p>
                        <h2>A calm control center for every bill and budget line.</h2>
                    </div>
                    <div className="landing__benefit-grid">
                        {benefitCards.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <article
                                    key={item.title}
                                    className="landing__benefit-card landing__tracked landing__reveal"
                                    style={{ '--reveal-order': index + 3 }}
                                    onMouseMove={(e) => handleTrackedMove(e, 10, 8)}
                                    onMouseLeave={handleTrackedLeave}
                                >
                                    <Icon size={18} />
                                    <h3>{item.title}</h3>
                                    <p>{item.text}</p>
                                </article>
                            );
                        })}
                    </div>
                </section>

                <section id="how" className="landing__section landing__reveal" style={{ '--reveal-order': 3 }}>
                    <div className="landing__section-head">
                        <p className="landing__section-kicker">How it works</p>
                        <h2>Three steps to complete monthly visibility.</h2>
                    </div>
                    <div className="landing__steps-grid">
                        {steps.map((step, index) => (
                            <article
                                key={step.title}
                                className="landing__step-card landing__tracked landing__reveal"
                                style={{ '--reveal-order': index + 4 }}
                                onMouseMove={(e) => handleTrackedMove(e, 9, 7)}
                                onMouseLeave={handleTrackedLeave}
                            >
                                <span className="landing__step-index">0{index + 1}</span>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="faq" className="landing__section landing__reveal" style={{ '--reveal-order': 4 }}>
                    <div className="landing__section-head">
                        <p className="landing__section-kicker">FAQ</p>
                        <h2>Your questions, answered clearly.</h2>
                    </div>
                    <div className="landing__faq-list">
                        {faqs.map((item, index) => {
                            const expanded = openFaqIndex === index;
                            return (
                                <article
                                    key={item.question}
                                    className="landing__faq-item landing__tracked landing__reveal"
                                    style={{ '--reveal-order': index + 5 }}
                                    onMouseMove={(e) => handleTrackedMove(e, 8, 6)}
                                    onMouseLeave={handleTrackedLeave}
                                >
                                    <button
                                        type="button"
                                        className="landing__faq-btn"
                                        aria-expanded={expanded}
                                        onClick={() => setOpenFaqIndex(expanded ? -1 : index)}
                                    >
                                        <span>{item.question}</span>
                                        <ChevronDown size={16} className={expanded ? 'is-open' : ''} />
                                    </button>
                                    {expanded && <p>{item.answer}</p>}
                                </article>
                            );
                        })}
                    </div>
                </section>

                <section className="landing__final-cta landing__tracked landing__reveal" style={{ '--reveal-order': 5 }}>
                    <div>
                        <p className="landing__section-kicker">Ready to simplify your bills?</p>
                        <h2>Start building a calmer monthly system with SpendLens.</h2>
                    </div>
                    <div className="landing__final-actions">
                        <Link to={startUrl} className="landing__btn landing__btn--solid">
                            {user ? 'Go to Dashboard' : 'Create Free Account'}
                        </Link>
                        {!user && (
                            <Link to="/auth?mode=login" className="landing__btn landing__btn--ghost">
                                Sign In
                            </Link>
                        )}
                    </div>
                </section>
            </main>

            <footer className="landing__footer">
                <div className="landing__footer-brand">
                    <Wallet size={16} />
                    <span>SpendLens</span>
                </div>
                <p>Secure, elegant, and fast billing management for modern users.</p>
                <div className="landing__footer-links">
                    <a href="#why">Why SpendLens</a>
                    <a href="#how">How It Works</a>
                    <a href="#faq">FAQ</a>
                </div>
            </footer>
        </div>
    );
}
