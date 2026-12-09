
import React from 'react';
import './About.css';

const values = [
  {
    number: '01',
    icon: '✦',
    title: 'Quality Comes First',
    description:
      'We focus on thoughtfully selected products that bring together quality, comfort and everyday value.'
  },
  {
    number: '02',
    icon: '♛',
    title: 'Style That Inspires',
    description:
      'Discover modern styles and fresh trends that help you express your personality with confidence.'
  },
  {
    number: '03',
    icon: '♡',
    title: 'Customer Is Our Priority',
    description:
      'Your satisfaction matters. We aim to make every interaction simple, helpful and enjoyable.'
  },
  {
    number: '04',
    icon: '✧',
    title: 'Shopping Made Simple',
    description:
      'Explore your favourites through a convenient online shopping experience designed around you.'
  }
];

const About = () => {
  return (
    <main className="about-page">

      {/* PREMIUM HERO */}
      <section className="about-hero">
        <div className="about-hero-image" />

        <div className="about-hero-inner">
          <div className="about-hero-copy">
            <span className="about-kicker">
              THE WORLD OF AKHIL'S TRENDSZZ
            </span>

            <h1>
              A little more
              <span> style.</span>
              <br />
              A lot more
              <span> you.</span>
            </h1>

            <p>
              Discover a world where modern trends meet everyday
              expression. Find the pieces that feel like you.
            </p>

            <div className="about-hero-bottom">
              <span className="about-hero-rule" />
              <span>STYLE · QUALITY · CONFIDENCE</span>
            </div>
          </div>

          <div className="about-hero-stamp">
            <span>YOUR STYLE</span>
            <strong>YOUR</strong>
            <strong>TRENDS</strong>
            <span className="about-stamp-star">✦</span>
          </div>
        </div>

        <div className="about-hero-index">01 / OUR STORY</div>
      </section>

      {/* INTRODUCTION */}
      <section className="about-intro">
        <div className="about-intro-label">
          <span className="about-section-kicker">WHO WE ARE</span>
          <span className="about-intro-line" />
        </div>

        <div className="about-intro-content">
          <h2>
            Fashion is not just
            <span> what you wear.</span>
            It's how you express yourself.
          </h2>

          <p>
            At Akhil’s Trendszz, we believe personal style is a
            reflection of individuality. Our aim is to bring
            together fashionable collections and a convenient
            shopping experience, so discovering your next
            favourite feels effortless.
          </p>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="about-story">
        <div className="about-story-visual">
          <div className="about-story-main-image">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1100&q=85"
              alt="Contemporary fashion store interior"
            />
          </div>

          <div className="about-story-small-image">
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=650&q=85"
              alt="People enjoying a fashion shopping experience"
            />
          </div>

          <div className="about-story-image-caption">
            <span>THE AKHIL'S TRENDSZZ EXPERIENCE</span>
            <strong>Made for your style.</strong>
          </div>
        </div>

        <div className="about-story-copy">
          <span className="about-section-kicker">OUR STORY</span>

          <h2>
            Made for the way
            <span> you live.</span>
          </h2>

          <p>
            We started with a simple idea: shopping for products
            you love should feel easy, inspiring and enjoyable.
          </p>

          <p>
            Akhil’s Trendszz brings together style and convenience
            in one place. Whether you are looking for everyday
            essentials or something special, we want you to find
            choices that match your taste and lifestyle.
          </p>

          <p>
            Every detail of our shopping experience is built
            around helping you explore, discover and choose
            with confidence.
          </p>

          <div className="about-story-signoff">
            <span>✦</span>
            <div>
              <strong>Your individuality. Your choice.</strong>
              <small>That is what style means to us.</small>
            </div>
          </div>
        </div>
      </section>

      {/* BRAND MANIFESTO */}
      <section className="about-manifesto">
        <div className="about-manifesto-decoration">T</div>

        <div className="about-manifesto-content">
          <span className="about-section-kicker">
            MORE THAN A SHOPPING DESTINATION
          </span>

          <h2>
            Don't just follow
            <span> trends.</span>
            Make them yours.
          </h2>

          <p>
            Your style has its own story. We are here to help
            you explore it, express it and make every choice
            your own.
          </p>

          <div className="about-manifesto-footer">
            <span />
            AKHIL'S TRENDSZZ
            <span />
          </div>
        </div>
      </section>

      {/* BRAND VALUES */}
      <section className="about-values">
        <div className="about-values-heading">
          <div>
            <span className="about-section-kicker">
              THE WAY WE THINK
            </span>
            <h2>
              What defines
              <span> our brand.</span>
            </h2>
          </div>

          <p>
            The principles behind every collection, every
            interaction and every shopping experience.
          </p>
        </div>

        <div className="about-values-grid">
          {values.map((value) => (
            <article className="about-value-card" key={value.number}>
              <div className="about-value-top">
                <span className="about-value-icon">{value.icon}</span>
                <span className="about-value-number">{value.number}</span>
              </div>

              <h3>{value.title}</h3>
              <p>{value.description}</p>

              <div className="about-value-bottom">
                <span />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SHOPPING EXPERIENCE */}
      <section className="about-experience">
        <div className="about-experience-image">
          <img
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1100&q=85"
            alt="Fashion collection and clothing display"
          />
          <div className="about-experience-image-label">
            <span>EXPLORE</span>
            <strong>YOUR STYLE</strong>
          </div>
        </div>

        <div className="about-experience-copy">
          <span className="about-section-kicker">
            YOUR SHOPPING JOURNEY
          </span>

          <h2>
            Discover more.
            <span> Choose confidently.</span>
          </h2>

          <p>
            We want your experience at Akhil’s Trendszz to be
            as enjoyable as finding something you truly love.
            Explore our collections and discover products
            that fit your everyday life.
          </p>

          <div className="about-experience-list">
            <div>
              <span>01</span>
              <p>
                <strong>Explore with ease</strong>
                <small>Browse collections in one convenient place.</small>
              </p>
            </div>

            <div>
              <span>02</span>
              <p>
                <strong>Find your favourites</strong>
                <small>Discover products that match your taste.</small>
              </p>
            </div>

            <div>
              <span>03</span>
              <p>
                <strong>Enjoy your experience</strong>
                <small>Make every shopping moment feel effortless.</small>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BRAND SIGNATURE */}
      <section className="about-signature">
        <div className="about-signature-inner">
          <span className="about-signature-kicker">THIS IS US</span>

          <div className="about-signature-star">✦</div>

          <h2>
            Akhil’s <span>Trendszz</span>
          </h2>

          <p>
            Your Style. Your Choice. Your Trends.
          </p>

          <div className="about-signature-divider">
            <span />
            <i>✦</i>
            <span />
          </div>
        </div>
      </section>

    </main>
  );
};

export default About;
